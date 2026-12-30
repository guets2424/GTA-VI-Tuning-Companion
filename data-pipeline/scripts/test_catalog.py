import json, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
import catalog as c

def row(**overrides):
    # Synthetic test fixtures only; never saved in production.
    return dict(name='Test Model',brand='Test Brand',is_standout=False,source_url='https://example.test/a',source_kind='reference',**{}) | overrides

class CatalogTests(unittest.TestCase):
    def test_missing_fields_are_null_and_flagged(self):
        items,_,_=c.merge([c.normalize(row())])
        v=items[0]
        self.assertIsNone(v['register_price']);self.assertIsNone(v['image_url'])
        self.assertEqual(v['base_stats'],dict.fromkeys(c.STATS));self.assertTrue(v['needs_review'])
        c.validate_catalog(items)
    def test_duplicate_merge_and_conflict(self):
        a=c.normalize(row(speed=7,register_price=100))
        b=c.normalize(row(speed=8,sell_value=50,source_url='https://example.test/b'))
        items,conflicts,duplicates=c.merge([a,b])
        self.assertEqual(len(items),1);self.assertIsNone(items[0]['base_stats']['speed'])
        self.assertEqual(items[0]['register_price'],100);self.assertEqual(items[0]['sell_value'],50)
        self.assertEqual(len(conflicts),1);self.assertEqual(duplicates[0]['merged_rows'],1)
        self.assertEqual(len(conflicts[0]['candidates']),2)
    def test_standout_separate(self):
        base=c.normalize(row())
        variant=c.normalize(row(id='test-brand-test-model-standout-red',name='Test Model Red',is_standout=True,base_model_id=base['id']))
        items,_,_=c.merge([base,variant]);self.assertEqual(len(items),2);c.validate_catalog(items)
    def test_reject_ambiguous_standout(self):
        with self.assertRaises(ValueError):c.normalize(row(is_standout=True))
    def test_invalid_stats_and_price(self):
        for v in (11,-1,'NaN','inf',True):
            with self.assertRaises(ValueError):c.normalize(row(speed=v))
        with self.assertRaises(ValueError):c.normalize(row(register_price='1,000'))
    def test_no_unverified_source(self):
        with self.assertRaises(ValueError):c.normalize(row(source_url=None))
        with self.assertRaises(ValueError):c.normalize(row(image_url='not a url'))
    def test_batch_cap(self):
        with self.assertRaises(ValueError):c.merge([c.normalize(row(id=f'test-{i}')) for i in range(61)])
    def test_community(self):
        items,_,_=c.merge([c.normalize(row(source_kind='community'))]);self.assertEqual(items[0]['confidence'],'community')
    def test_prepare_and_apply_no_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);src=root/'raw.json';src.write_text(json.dumps([row()]))
            catalogue=root/'vehicles.json';catalogue.write_text('[]')
            with patch.object(c,'CATALOG',catalogue),patch.object(c,'PIPE',root):
                c.prepare('001',[str(src)])
                self.assertEqual(json.loads(catalogue.read_text()),[])
                self.assertTrue((root/'reports/lot_001_report.md').exists())
                c.apply('001');self.assertEqual(len(json.loads(catalogue.read_text())),1)
                with self.assertRaises(ValueError):c.apply('001')
                with self.assertRaises(ValueError):c.prepare('001',[str(src)])
    def test_no_missing_without_review(self):
        items,_,_=c.merge([c.normalize(row())]);items[0]['needs_review']=False
        with self.assertRaises(ValueError):c.validate_catalog(items)
if __name__=='__main__':unittest.main()
