"""发布前回归。使用临时 SQLite 和进程内 HTTP 客户端，不读写业务库。"""
import datetime as dt
import json
import os
from pathlib import Path
import tempfile
import unittest
import warnings

from fastapi.testclient import TestClient
from sqlalchemy import select

ROOT = Path(__file__).resolve().parents[1]


def main():
    # 配置与数据库引擎在 import 时初始化，必须先隔离数据源与 AI 运行模式。
    with tempfile.TemporaryDirectory() as tmp:
        os.environ.update(DATABASE_URL=f"sqlite:///{Path(tmp).as_posix()}/release.db",
                          AGENT_MODE="rule", API_V1_PREFIX="/api")
        from run import _bootstrap_demo_data
        from app.core.database import SessionLocal, engine
        from app.main import app
        from app.models import AuditLog, Park

        try:
            _bootstrap_demo_data()
            with SessionLocal() as db:
                park = db.scalar(select(Park).order_by(Park.id))
                park.park_name = "重启保留标记"
                db.commit()
            _bootstrap_demo_data()
            with SessionLocal() as db:
                if db.scalar(select(Park.park_name).order_by(Park.id)) != "重启保留标记":
                    raise AssertionError("普通启动覆盖了已有数据")
            with TestClient(app) as client:
                suite = ReleaseTests()
                suite.client = client
                suite.check_versions()
                suite.check_project_change()
                with SessionLocal() as db:
                    log = db.scalars(select(AuditLog).where(
                        AuditLog.object_type == "ProjectChange",
                        AuditLog.object_id == suite.approved_id,
                        AuditLog.action == "APPROVE",
                    )).one()
                    suite.assertEqual(log.before_value["status"], "PENDING")
                    suite.assertEqual(log.after_value["status"], "APPROVED")
                    suite.assertEqual(log.after_value["approved_budget"] -
                                      log.before_value["approved_budget"], 4800)
            print("PASS 首次启动、保留已有数据、版本、项目范围、变更推演、审批与审计")
        finally:
            engine.dispose()


class ReleaseTests(unittest.TestCase):
    def check_versions(self):
        version = (ROOT / "backend/VERSION").read_text(encoding="utf-8").strip()
        self.assertRegex(version, r"^\d+\.\d+\.\d+$")
        front = ROOT / "frontend"

        def read(name):
            return json.loads((front / name).read_text(encoding="utf-8"))

        lock = read("package-lock.json")
        saved = read("openapi.json")
        with warnings.catch_warnings():
            warnings.filterwarnings("error", message="Duplicate Operation ID.*")
            live = self.client.get("/openapi.json").json()
        health = self.client.get("/api/health").json()
        self.assertEqual(health["status"], "healthy")
        self.assertEqual(health["database"]["rows"]["parks"], 4)
        for current in (read("package.json")["version"], lock["version"],
                        lock["packages"][""]["version"], saved["info"]["version"],
                        live["info"]["version"], health["version"],
                        self.client.get("/api/meta").json()["platform"]["version"]):
            self.assertEqual(current, version)
        self.assertEqual({(p, m) for p, ops in live["paths"].items() for m in ops},
                         {(p, m) for p, ops in saved["paths"].items() for m in ops})

    def login(self, username):
        r = self.client.post("/api/auth/login", json={"username": username, "password": "Park@2026"})
        self.assertEqual(r.status_code, 200)
        return {"Authorization": "Bearer " + r.json()["access_token"]}

    def check_project_change(self):
        admin, manager, pm = (self.login(u) for u in ("admin", "p1_manager", "p1_pm"))
        self.assertFalse(self.client.get("/api/auth/parks", headers=manager).json()["can_switch"])
        self.assertTrue(self.client.get("/api/auth/parks", headers=admin).json()["can_switch"])
        root = "/api/projects"
        visible = self.client.get(root, headers=pm).json()["items"]
        self.assertEqual([p["project_name"] for p in visible], ["A栋厂房改造工程"])
        pid = visible[0]["id"]
        other = next(p["id"] for p in self.client.get(root, headers=manager).json()["items"]
                     if p["id"] != pid)
        base = f"{root}/{pid}"
        for suffix in ("", "/gantt", "/evm", "/risks", "/milestones", "/agile"):
            self.assertEqual(self.client.get(f"{root}/{other}{suffix}", headers=pm).status_code, 403)

        def detail(user=admin):
            r = self.client.get(base, headers=user)
            self.assertEqual(r.status_code, 200)
            return r.json()

        def create(body):
            r = self.client.post(base + "/change-requests", headers=manager,
                                 params={"title": "工期变更回归"}, json=body)
            self.assertEqual(r.status_code, 200, r.text)
            return r.json()

        def decide(cid, decision, code=200, user=admin):
            r = self.client.post(f"{base}/changes/{cid}/decision", headers=user,
                                 params={"decision": decision})
            self.assertEqual(r.status_code, code, r.text)

        initial = detail()["project"]
        tasks = self.client.get(base + "/gantt", headers=pm).json()["tasks"]
        parents = {t["parent_id"] for t in tasks}
        tid = next(t["id"] for t in tasks if t["is_critical"] and t["id"] not in parents)
        body = {"scenarios": [{"task_id": tid, "delay_days": 4}], "daily_cost": 1200}
        for suffix in ("change-impact", "change-requests?title=demo"):
            r = self.client.post(f"{root}/{other}/{suffix}", headers=pm, json=body)
            self.assertEqual(r.status_code, 403)
        sim = self.client.post(base + "/change-impact", headers=manager, json=body).json()
        self.assertEqual((sim["schedule_shift_days"], sim["cost_impact"]), (4, 4800))
        first, stale = create(body), create(body)
        self.approved_id = first["id"]
        own = detail(manager)
        self.assertEqual(own["project"], initial)
        self.assertFalse(next(c for c in own["changes"] if c["id"] == first["id"])["can_decide"])
        decide(first["id"], "APPROVED", 403, manager)
        decide(first["id"], "APPROVED")
        decide(first["id"], "APPROVED", 409)
        decide(stale["id"], "APPROVE", 409)
        decide(stale["id"], "REJECTED")
        end = dt.date.fromisoformat(initial["planned_end_date"])
        updated = detail()["project"]
        self.assertEqual(updated["planned_end_date"], (end + dt.timedelta(days=4)).isoformat())
        self.assertEqual(updated["baseline_end_date"], updated["planned_end_date"])
        for key in ("approved_budget", "budget"):
            self.assertEqual(updated[key], initial[key] + 4800)
        unknown = create({**body, "daily_cost": None})
        self.assertIsNone(unknown["impact_cost"])
        decide(unknown["id"], "REJECT")
        self.assertEqual(detail()["project"], updated)
        zero = create({**body, "daily_cost": 0})
        self.assertEqual(zero["impact_cost"], 0)
        decide(zero["id"], "APPROVE")
        final = detail()["project"]
        self.assertEqual(final["planned_end_date"], (end + dt.timedelta(days=8)).isoformat())
        self.assertEqual(final["approved_budget"], updated["approved_budget"])


if __name__ == "__main__":
    main()
