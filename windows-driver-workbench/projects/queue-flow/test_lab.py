import unittest
import tempfile
from pathlib import Path
from lab import run, DEMO, load_scenario
class TestLab(unittest.TestCase):
    def test_positive(self):
        r=run(DEMO); self.assertTrue(r["conserved"]); self.assertEqual(r["counts"]["completed"],1)
    def test_negative(self):
        r=run([["submit","x"],["submit","x"],["complete","x"],["cancel","x"],["complete","x"]])
        self.assertEqual([x["accepted"] for x in r["history"]],[True,False,False,True,False])
        self.assertEqual(r["submitted"],1)
    def test_malformed(self):
        for v in [None,{},[["submit"]],[["submit",3]],[["","a"]]]:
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

    def test_deterministic(self):
        self.assertEqual(run(DEMO), run(DEMO))

if __name__=="__main__": unittest.main()
