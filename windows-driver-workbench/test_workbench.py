"""Launcher verification uses only bundled synthetic fixtures."""
import json
from pathlib import Path
import subprocess
import sys
import unittest
from unittest.mock import patch
import workbench


class WorkbenchTests(unittest.TestCase):
    def test_catalog(self):
        self.assertEqual(len(workbench.PROJECTS), 15)
        self.assertEqual(len({p[1] for p in workbench.PROJECTS.values()}), 3)
        self.assertTrue(all((workbench.ROOT / slug / p[4][0]).is_file()
                            for slug, p in workbench.PROJECTS.items()))

    def test_all_synthetic_demos(self):
        for slug in workbench.PROJECTS:
            with self.subTest(slug=slug):
                result = workbench.run_demo(slug)
                self.assertTrue(result["ok"], result)
                self.assertEqual(result["exit_code"], 0)
                self.assertIn("output", result)

    def test_reject_unknown(self):
        with patch("workbench.subprocess.run") as call:
            with self.assertRaises(ValueError):
                workbench.run_demo("../unlisted")
            call.assert_not_called()

    def test_fixed_command_and_timeout(self):
        with patch("workbench.subprocess.run", side_effect=subprocess.TimeoutExpired("demo", 8)) as call:
            result = workbench.run_demo("inf-studio")
        self.assertFalse(result["ok"])
        args, kwargs = call.call_args
        self.assertEqual(args[0], [sys.executable, "-B", "tool.py", "fixtures/valid.inf"])
        self.assertIs(kwargs["shell"], False)
        self.assertEqual(kwargs["timeout"], 8)
        self.assertEqual(kwargs["cwd"], workbench.ROOT / "inf-studio")

    def test_output_limit(self):
        def fake(*args, **kwargs):
            kwargs["stdout"].write(b"x" * (workbench.MAX_OUT + 1))
            return subprocess.CompletedProcess(args, 0)
        with patch("workbench.subprocess.run", side_effect=fake):
            result = workbench.run_demo("inf-studio")
        self.assertFalse(result["ok"])
        self.assertIn("output exceeds", result["error"])

    def test_cli(self):
        launcher = Path(workbench.__file__)
        def run(*arguments):
            return subprocess.run([sys.executable, "-B", str(launcher), *arguments],
                                  timeout=15, capture_output=True, text=True)
        listing = run("--list")
        self.assertEqual(listing.returncode, 0)
        self.assertEqual(len(json.loads(listing.stdout)), 15)
        one = run("--demo", "verification-desk")
        self.assertEqual(one.returncode, 0)
        self.assertTrue(json.loads(one.stdout)["ok"])
        self.assertEqual(run("--demo", "../unknown").returncode, 2)


if __name__ == "__main__":
    unittest.main()
