import sys
from pathlib import Path
import unittest
import tempfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import offline_link_audit as tool
class Test(unittest.TestCase):
    def test_links(self):
        base=Path(__file__).resolve().parents[1]/"examples"
        self.assertEqual(tool.audit(base,["good.md"]),{"status":"pass","checked":1,"skipped":1,"issues":[]})
        self.assertEqual([x["kind"] for x in tool.audit(base,["bad.md"])["issues"]],["missing_target","unsafe_target"])
    def test_document_escape(self):
        with self.assertRaises(ValueError): tool.audit(".",["../outside.md"])
    def test_symlink_escape(self):
        with tempfile.TemporaryDirectory() as temp:
            base=Path(temp); root=base/"root";root.mkdir()
            (base/"outside").write_text("x")
            (root/"link").symlink_to(base/"outside")
            (root/"doc.md").write_text("[link](link)")
            self.assertEqual(tool.audit(root,["doc.md"])["issues"][0]["kind"],"unsafe_target")

    def test_percent_escape_and_invalid_url(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            (root/"doc.md").write_text("a\n[bad](bad%QQ)\n[bad](http://[)\n",encoding="utf-8")
            (root/"bad%QQ").write_text("x",encoding="utf-8")
            self.assertEqual(tool.audit(root,["doc.md"])["issues"],[
                {"document":1,"line":2,"kind":"unsafe_target"},
                {"document":1,"line":3,"kind":"unsafe_target"}])

    def test_direct_document_symlink_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp); original=root/"original"; alias=root/"alias"
            original.write_text("synthetic")
            try: alias.symlink_to(original)
            except (OSError,NotImplementedError): self.skipTest("symlinks not available")
            with self.assertRaises(ValueError): tool.audit(root,["alias"])
