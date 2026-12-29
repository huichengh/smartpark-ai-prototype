"""从当前 Git 提交导出带版本号的可复现源码包，不扫描本机工作目录。"""
from pathlib import Path
import subprocess
import zipfile


ROOT = Path(__file__).resolve().parents[1]


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=ROOT, encoding="utf-8").strip()


def main() -> None:
    commit = git("rev-parse", "HEAD")
    version = git("show", f"{commit}:backend/VERSION")
    name = f"SmartPark-v{version}-{commit[:7]}"
    target = ROOT / f"{name}.zip"
    # 只打包已提交文件，排除运行时数据、私有配置、构建副本和 Word 文稿。
    args = ["git", "archive", "--format=zip", f"--prefix={name}/", f"--output={target}",
            commit, "--", ".", ":(exclude)*.docx", ":(exclude)*.doc", ":(exclude)backend/data",
            ":(exclude)backend/webui", ":(exclude)frontend/dist", ":(exclude)**/.env",
            ":(exclude)**/.env.*.local", ":(exclude)*.db", ":(exclude)*.sqlite3"]
    subprocess.run(args, cwd=ROOT, check=True)
    with zipfile.ZipFile(target) as z:
        for required in ("README.md", "HANDOFF.md", "CHANGELOG.md", "backend/VERSION",
                         "backend/run.py", "frontend/package-lock.json"):
            z.getinfo(f"{name}/{required}")
        print(f"{target.name} · {len(z.namelist())} 项 · {target.stat().st_size / 1048576:.1f} MB")
    print("源码来自 HEAD，未提交的修改不会打入。构建与运行方法见 HANDOFF.md。")


if __name__ == "__main__":
    main()
