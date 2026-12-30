import sys
from pathlib import Path
import unittest
import tempfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import changelog_builder as tool
class Test(unittest.TestCase):
    base=Path(__file__).resolve().parents[1]/"examples"
    def test_dedupe(self):
        result=tool.build(self.base/"entries.json")
        self.assertEqual(result,{"status":"pass","groups":{"fixed":[{"text":"Improve loading","issues":["#3","#12"]}],"added":[{"text":"Export report","issues":[]}]},"issues":[]})
    def test_conflict(self):
        r=tool.build(self.base/"bad.json")
        self.assertEqual(r["status"],"fail");self.assertEqual(r["groups"],{})
    def test_bad_ref(self):
        with self.assertRaises(ValueError): tool.build(self.base/"malformed.json")

    def test_direct_symlink_input_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp); original=root/"original"; alias=root/"alias"
            original.write_text("synthetic")
            try: alias.symlink_to(original)
            except (OSError,NotImplementedError): self.skipTest("symlinks not available")
            with self.assertRaises(ValueError): tool.read_text(alias)
