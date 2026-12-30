"""用临时演示库生成只读单文件预览。先在 frontend 运行 npm run build。"""
from __future__ import annotations

import json
import logging
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import parse_qsl, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"

# 收录各页面首屏，另取常用子页。查询参数必须完全匹配，不回退到其他园区的数据。
SCOPED = """
/dashboard/summary
/dashboard/alerts
/agent/daily-insight
/space/buildings?page_size=100
/space/spaces?page=1&page_size=15
/leasing/funnel
/leasing/leads?page=1&page_size=15
/leasing/stagnant?days=14
/enterprise/enterprises?page=1&page_size=15
/operating/metrics
/operating/renewal-risks?window_days=90
/operating/spaces?page_size=6
/operating/spaces?page_size=50
/operating/actions?status=PENDING_APPROVAL&page_size=3
/operating/actions?page=1&page_size=15
/operating/sla-summary
/contracts/expiring?days=90
/contracts?page=1&page_size=15
/finance/summary
/finance/bills?page=1&page_size=15
/projects/portfolio
/operation/work-orders?page=1&page_size=15
/operation/work-orders/stats/by-type
/operation/energy/summary?days=30
/operation/energy/records?page=1&page_size=15
/operation/safety/summary
/operation/safety/incidents?page=1&page_size=15
/operation/parking/overview
/operation/meeting-rooms/bookings?page=1&page_size=15
/report/park-monthly
/projects?page=1&page_size=50
/report/archive?page=1&page_size=15
""".split()

GLOBAL = """
/auth/parks
/notification/unread-count
/approvals/todo-count
/space/parks
/leasing/channels
/enterprise/policies?page_size=50
/approvals/todo
/approvals?page=1&page_size=20
/agent/agents
/agent/recommendations?page=1&page_size=20
/data/overview
/data/catalog
/report/types
/report/summary
/notification/meta/dict
/notification/stats
/notification?page=1&page_size=15
/audit/meta/dict
/audit/stats
/audit?page=1&page_size=20
/system/dict
/system/organizations
/system/parks
""".split()

PRIVATE = re.compile(
    r"phone|mobile|email|address|password|secret|token|api_key|id_card|credential|"
    r"before_value|after_value|request_body|user_agent|ip_address", re.I
)


def scrub(item):
    if isinstance(item, dict):
        return {k: scrub(v) for k, v in item.items() if not PRIVATE.search(k)}
    if isinstance(item, list):
        return [scrub(v) for v in item]
    return item


def snapshot(client):
    result = {}
    auth = client.post("/api/auth/login", json={"username": "admin", "password": "Park@2026"})
    auth.raise_for_status()
    headers = {"Authorization": "Bearer " + auth.json()["access_token"]}

    def take(route, park=None):
        url = urlsplit(route)
        params = dict(parse_qsl(url.query))
        if park is not None:
            params["park_id"] = str(park)
        key = url.path + "?" + "&".join(k + "=" + v for k, v in sorted(params.items()))
        if key not in result:
            response = client.get("/api" + url.path, params=params, headers=headers)
            response.raise_for_status()
            result[key] = scrub(response.json())
        return result[key]

    for route in GLOBAL:
        take(route)
    result["/agent/llm/status?"] = {"mode": "rule", "enabled": False, "reachable": False}
    parks = take("/auth/parks")["items"]
    for pid in [None] + [p["id"] for p in parks]:
        for route in SCOPED:
            take(route, pid)
        if pid is not None:
            twin = take(f"/space/parks/{pid}/twin")
            for node in twin["nodes"]:
                take(f"/space/buildings/{node['id']}/risks")
    for project in take("/projects/portfolio")["items"]:
        path = f"/projects/{project['id']}"
        for suffix in ("", "/gantt", "/evm"):
            take(path + suffix)
        if project.get("management_method") in ("AGILE", "HYBRID"):
            take(path + "/agile")
    for ent in take("/enterprise/enterprises?page=1&page_size=15")["items"]:
        take(f"/enterprise/enterprises/{ent['id']}")
    return result


def main():
    sys.path.insert(0, str(BACKEND))
    os.chdir(BACKEND)
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        os.environ.update(DATABASE_URL=f"sqlite:///{folder.as_posix()}/demo.db",
                          AGENT_MODE="rule", API_V1_PREFIX="/api")
        from fastapi.testclient import TestClient
        from run import _bootstrap_demo_data
        from app.core.database import engine
        from app.main import app

        logging.disable(logging.WARNING)
        try:
            _bootstrap_demo_data()
            with TestClient(app) as client:
                data = snapshot(client)
        finally:
            engine.dispose()
        print(f"演示快照共 {len(data)} 组数据", flush=True)
        target = folder / "demo.json"
        target.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["node", "scripts/preview.cjs", str(target)],
                       cwd=ROOT / "frontend", check=True)


if __name__ == "__main__":
    main()
