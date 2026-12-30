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
        schema={"id":{"type":"integer","required":True}}
        self.assertTrue(check({"schema":schema,"records":[{"id":1}]})["ok"])
        self.assertFalse(check({"schema":schema,"records":[{"id":True}]})["ok"])
        self.assertFalse(check({"schema":schema,"records":[{}]})["ok"])
        self.assertFalse(check({"schema":schema,"records":[{"id":1,"extra":0}]})["ok"])
        self.assertBad({"schema":{"id":{"type":[],"required":True}},"records":[{}]})
    def test_duplicate_json_keys(self):
        p=self.root/"input"
        p.write_text('{"x":1,"x":2}')
        with self.assertRaises(ValueError): tool.load_json(p)

    def test_input_size_limit(self):
        p=self.root/"input"
        p.write_bytes(b"x"*(tool.MAX_BYTES+1))
        with self.assertRaises(ValueError): tool.read_input(p)

    def test_work_budget(self):
        schema={str(i):{"type":"string","required":True} for i in range(256)}
        self.assertBad({"schema":schema,"records":[{}]*400})
        self.assertBad({"schema":schema,"records":[{}]*40})
