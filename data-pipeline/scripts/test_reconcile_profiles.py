import unittest,tempfile
from pathlib import Path
from reconcile_profiles import exact_cross,merge_value,read_workshop
from crosscheck_technical_presets import unique_links,hash8
class ReconcileTests(unittest.TestCase):
 def test_exact_year_and_ambiguity(self):
  r={'name':"'95 Test Model"}
  self.assertEqual(exact_cross([r],'Test Model (1995)'),r)
  self.assertIsNone(exact_cross([r],'Test Model'))
  self.assertIsNone(exact_cross([r,r],"'95 Test Model"))
 def test_existing_conflict_stays_null(self):
  v={'id':'fixture','price':None};c=[];changes=[]
  merge_value(v,'price',10,'fixture',{('fixture','price')},c,changes)
  self.assertIsNone(v['price']);self.assertEqual(changes,[])
  v['price']=11;merge_value(v,'price',10,'fixture',set(),c,changes)
  self.assertIsNone(v['price']);self.assertEqual(len(c),1)
 def test_technical_label_collisions(self):
  self.assertEqual(unique_links(['Part A','Part B'],[('00000001','Part A'),('00000002','Part A'),('00000003','Part B')]),[['Part B','00000003']])
  self.assertEqual(hash8('ABC'),'00000ABC')
  with self.assertRaises(ValueError):hash8('nothex')
 def test_extract_vehicle_menu_only(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'fixture.html';p.write_text('<fieldset id="at-v-perf"><label data-at-cout="123" data-at-cles="engine"><span lang="en">Example</span></label></fieldset><fieldset id="at-w-other"><label data-at-cout="999" data-at-cles="other">Other</label></fieldset>')
   r=read_workshop(p);self.assertEqual(len(r),1);self.assertEqual(r[0]['minimum_observed_price'],123);self.assertIsNone(r[0]['vehicle_id']);self.assertIsNone(r[0]['shop_id'])
