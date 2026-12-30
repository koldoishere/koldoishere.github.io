import unittest, json
from pathlib import Path
from tool import guide
HERE = Path(__file__).parent/'fixtures'
class TestGuide(unittest.TestCase):
    def test_umdf(self):
        self.assertEqual(guide(json.loads((HERE/'umdf.json').read_text()))['discussion'],'Consider UMDF')
    def test_malformed(self):
        with self.assertRaises(ValueError):
            guide(json.loads((HERE/'malformed.json').read_text()))
    def test_class_first(self):
        self.assertIn('class-specific',guide(dict(existing_class='yes',umdf_supported='yes',kernel_only='no'))['discussion'])
    def test_kmdf(self):
        self.assertIn('KMDF',guide(dict(existing_class='no',umdf_supported='no',kernel_only='yes'))['discussion'])
    def test_contradiction(self):
        self.assertIn('conflicting',guide(dict(existing_class='no',umdf_supported='yes',kernel_only='yes'))['discussion'])
    def test_unknown(self):
        self.assertIn('Research',guide(dict(existing_class='unknown',umdf_supported='unknown',kernel_only='unknown'))['discussion'])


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

if __name__=='__main__':
    unittest.main()
