import unittest
import tempfile
from pathlib import Path
from lab import run, DEMO, load_scenario
class TestLab(unittest.TestCase):
    def test_positive(self):
        self.assertTrue(run(DEMO)["local_checklist_complete"]); self.assertFalse(run(DEMO)["certified"])
    def test_negative(self):
        r=run({"revision":"v2","artifacts":[{"check":"build","revision":"v1","status":"pass"},{"check":"review","revision":"v2","status":"fail"}]})
        self.assertEqual(r["matrix"],{"build":"stale","unit_tests":"missing","review":"fail","documentation":"missing"})
        self.assertFalse(r["local_checklist_complete"])
    def test_malformed(self):
        for v in [{},None,{"revision":"","artifacts":[]},{"revision":"x","artifacts":[{"check":"fake","revision":"x","status":"pass"}]},{"revision":"x","artifacts":[{"check":"review","revision":"x","status":"pass"}]*2}]:
            with self.assertRaises(ValueError):run(v)

    def test_ambiguous_and_bounded_json(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "scenario.json"
            for payload in (b'{"status":"fail","status":"pass"}', b" "*65537, b"["*2000+b"]"*2000):
                path.write_bytes(payload)
                with self.assertRaises(ValueError):
                    load_scenario(path)
            path.write_bytes(b"{}")
            self.assertEqual(load_scenario(path), {})
            path.write_text(__import__("json").dumps(["[" * 100, r'\"']), encoding="utf-8")
            self.assertEqual(load_scenario(path), ["[" * 100, r'\"'])

    def test_not_run_never_completes(self):
        entries = [{"check":k,"revision":"v","status":"pass"} for k in ("build","unit_tests","review","documentation")]
        for status in ("not-run", "fail"):
            entries[0]["status"] = status
            self.assertFalse(run({"revision":"v","artifacts":entries})["local_checklist_complete"])

    def test_deterministic(self):
        self.assertEqual(run(DEMO), run(DEMO))

if __name__=="__main__": unittest.main()
