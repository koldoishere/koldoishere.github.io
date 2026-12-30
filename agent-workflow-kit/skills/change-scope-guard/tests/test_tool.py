import importlib.util, json, tempfile, unittest
from pathlib import Path
from types import SimpleNamespace
spec=importlib.util.spec_from_file_location("tool",Path(__file__).parents[1]/"scripts/tool.py")
tool=importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
class Tests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
    def invoke(self,data,mode="create"):
        p=self.root/"input"
        p.write_text(json.dumps(data),encoding="utf-8")
        return tool.run(SimpleNamespace(input=str(p),root=str(self.root),mode=mode))
    def assertBad(self,data):
        with self.assertRaises((ValueError,OSError)): self.invoke(data)
    def test_cases(self):
        check=self.invoke
        self.assertTrue(check({"changed":["src/a"],"include":["src"],"exclude":[]})["ok"])
        self.assertFalse(check({"changed":["src2/a"],"include":["src"],"exclude":[]})["ok"])
        self.assertFalse(check({"changed":["src/private/a"],"include":["src"],"exclude":["src/private"]})["ok"])
        self.assertBad({"changed":["../x"],"include":["src"],"exclude":[]})
        self.assertBad({"changed":["C:/private"],"include":["src"],"exclude":[]})
    def test_duplicate_json_keys(self):
        p=self.root/"input"
        p.write_text('{"x":1,"x":2}')
        with self.assertRaises(ValueError): tool.load_json(p)

    def test_input_size_limit(self):
        p=self.root/"input"
        p.write_bytes(b"x"*(tool.MAX_BYTES+1))
        with self.assertRaises(ValueError): tool.read_input(p)

    def test_component_boundaries_and_path_budget(self):
        r=self.invoke({"changed":["src","src/a","src2/a","src/private/a"],"include":["src"],"exclude":["src/private"]})
        self.assertEqual(r["denied"],[{"path":"src/private/a","reason":"excluded"},{"path":"src2/a","reason":"outside_include"}])
        self.assertBad({"changed":["x"*4097],"include":["src"],"exclude":[]})
