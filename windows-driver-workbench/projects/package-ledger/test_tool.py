import unittest, json, tempfile
from pathlib import Path
from tool import verify
HERE = Path(__file__).parent / 'fixtures'
class TestLedger(unittest.TestCase):
    def setUp(self):
        self.manifest = json.loads((HERE / 'manifest.json').read_text())
    def test_match(self):
        self.assertEqual([r['status'] for r in verify(HERE,self.manifest,['alpha.txt','beta.txt'])],['match','match'])
    def test_missing_scope(self):
        self.assertEqual([r['status'] for r in verify(HERE,self.manifest,['alpha.txt'])],['match','not_requested'])
    def test_mismatch(self):
        self.manifest['alpha.txt']='0'*64
        self.assertEqual(verify(HERE,self.manifest,['alpha.txt'])[0]['status'],'mismatch')
    def test_bad_manifest(self):
        with self.assertRaises(ValueError):
            verify(HERE,json.loads((HERE/'malformed.json').read_text()),['alpha.txt'])
    def test_no_traversal(self):
        self.assertEqual(verify(HERE,self.manifest,['../tool.py'])[0]['status'],'unavailable')
    def test_symlink(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            try:
                (root/'file.txt').symlink_to(HERE/'alpha.txt')
            except OSError:
                self.skipTest('symlinks unavailable')
            self.assertEqual(verify(root,{},['file.txt'])[0]['status'],'unavailable')


class TestInputBoundary(unittest.TestCase):
    def test_bounded_read(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"input.txt"
            p.write_bytes(b"hello")
            self.assertEqual(read_bounded(p, 5), "hello")
            with self.assertRaises(ValueError):
                read_bounded(p, 4)

    def test_malformed_encoding(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"input.txt"
            p.write_bytes(b"\xff")
            with self.assertRaises(UnicodeError):
                read_bounded(p, 10)

    def test_nonregular_input(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                read_bounded(Path(tmp), 10)

    def test_symlink_input(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"target.txt"
            p.write_bytes(b"data")
            link = Path(tmp)/"linked.txt"
            try:
                link.symlink_to(p)
            except OSError:
                self.skipTest("symlinks unavailable")
            with self.assertRaises(ValueError):
                read_bounded(link, 10)


class TestAmbiguousJson(unittest.TestCase):
    def test_repeated_keys(self):
        from tool import unique_object
        with self.assertRaises(ValueError):
            json.loads('{"example":1,"example":2}', object_pairs_hook=unique_object)

    def test_windows_case_aliases(self):
        with self.assertRaises(ValueError):
            verify(HERE, {"alpha.txt":"0"*64, "ALPHA.TXT":"0"*64}, ["alpha.txt"])
        with self.assertRaises(ValueError):
            verify(HERE, {}, ["alpha.txt", "ALPHA.TXT"])

if __name__ == '__main__':
    unittest.main()
