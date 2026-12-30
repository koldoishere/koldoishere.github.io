import unittest
import tempfile
from pathlib import Path
from lab import run, DEMO, load_scenario
class TestLab(unittest.TestCase):
    def test_positive(self): self.assertEqual(run(DEMO)["state"],"removed")
    def test_negative(self):
        r=run(["wake","discover","remove","start"])
        self.assertEqual(r["rejected"],2)
        self.assertEqual(r["state"],"removed")
    def test_malformed(self):
        for v in [None,{},[7],[""],["a"*61],["a"]*101]:
            with self.assertRaises(ValueError): run(v)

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

    def test_deterministic(self):
        self.assertEqual(run(DEMO), run(DEMO))

if __name__=="__main__": unittest.main()
