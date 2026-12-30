import sys
from pathlib import Path
import unittest
import tempfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import localization_parity as tool
class Test(unittest.TestCase):
    base=Path(__file__).resolve().parents[1]/"examples"
    def test_equal(self):
        self.assertEqual(tool.compare(self.base/"base.json",self.base/"good.json")["status"],"pass")
    def test_missing_extra_placeholder(self):
        self.assertEqual(tool.compare(self.base/"base.json",self.base/"bad.json")["issues"],[{"key":["item","count"],"kind":"missing"},{"key":["new"],"kind":"extra"},{"key":["greet"],"kind":"placeholder_mismatch"}])
    def test_unsupported(self):
        with self.assertRaises(ValueError): tool.compare(self.base/"base.json",self.base/"malformed.json")

    def test_direct_symlink_input_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp); original=root/"original"; alias=root/"alias"
            original.write_text("synthetic")
            try: alias.symlink_to(original)
            except (OSError,NotImplementedError): self.skipTest("symlinks not available")
            with self.assertRaises(ValueError): tool.read_text(alias)
