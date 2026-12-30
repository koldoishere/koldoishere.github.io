import sys
from pathlib import Path
import unittest
import tempfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import experiment_comparator as tool
class Test(unittest.TestCase):
    base=Path(__file__).resolve().parents[1]/"examples"
    def test_good(self):
        self.assertEqual(tool.compare(self.base/"base.json",self.base/"good.json",self.base/"thresholds.json")["status"],"pass")
    def test_bad(self):
        r=tool.compare(self.base/"base.json",self.base/"bad.json",self.base/"thresholds.json")
        self.assertEqual([m["status"] for m in r["metrics"]],["unknown","fail"])
        self.assertEqual(r["status"],"fail")
    def test_invalid(self):
        with self.assertRaises(ValueError): tool.compare(self.base/"base.json",self.base/"malformed.json",self.base/"thresholds.json")

    def test_exact_decimal_threshold(self):
        with tempfile.TemporaryDirectory() as temp:
            base=Path(temp); a=base/"a"; b=base/"b"; c=base/"c"
            a.write_text('{"m":{"value":1.0,"unit":"ms"}}')
            b.write_text('{"m":{"value":1.1,"unit":"ms"}}')
            c.write_text('{"m":{"direction":"lower","tolerance":0.1}}')
            r=tool.compare(a,b,c)
            self.assertEqual(r["status"],"pass")
            self.assertEqual(r["metrics"][0]["delta_exact"],"0.1")
            b.write_text('{"m":{"value":1.1000000000000000000001,"unit":"ms"}}')
            self.assertEqual(tool.compare(a,b,c)["status"],"fail")
            b.write_text('{"m":{"value":1e400,"unit":"ms"}}')
            with self.assertRaises(ValueError): tool.compare(a,b,c)

    def test_direct_symlink_input_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp); original=root/"original"; alias=root/"alias"
            original.write_text("synthetic")
            try: alias.symlink_to(original)
            except (OSError,NotImplementedError): self.skipTest("symlinks not available")
            with self.assertRaises(ValueError): tool.read_text(alias)
