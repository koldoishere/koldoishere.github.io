import sys
from pathlib import Path
import unittest
import tempfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import csv_quality as tool
class Test(unittest.TestCase):
    base=Path(__file__).resolve().parents[1]/"examples"
    def test_good(self):
        self.assertEqual(tool.check(self.base/"good.csv",["name"],["id"]),{"status":"pass","rows":2,"columns":2,"issues":[]})
    def test_bad(self):
        self.assertEqual(tool.check(self.base/"bad.csv",["name"],["id"])["issues"],[{"row":3,"column":2,"kind":"missing"},{"row":3,"first_row":2,"kind":"duplicate_key"},{"row":4,"kind":"shape"}])
    def test_header(self):
        with self.assertRaises(ValueError): tool.check(self.base/"malformed.csv",["name"],["id"])

    def test_header_only_fails(self):
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/"empty.csv";path.write_text("id,name\n",encoding="utf-8")
            self.assertEqual(tool.check(path,["name"],["id"]),{"status":"fail","rows":0,"columns":2,"issues":[{"kind":"empty_data"}]})

    def test_direct_symlink_input_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp); original=root/"original"; alias=root/"alias"
            original.write_text("synthetic")
            try: alias.symlink_to(original)
            except (OSError,NotImplementedError): self.skipTest("symlinks not available")
            with self.assertRaises(ValueError): tool.read_text(alias)

    def test_issue_budget(self):
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/"many.csv"
            columns=[str(i) for i in range(100)]
            path.write_text(",".join(columns)+"\n"+((","*99)+"\n")*101)
            with self.assertRaises(ValueError): tool.check(path,columns,["0"])
