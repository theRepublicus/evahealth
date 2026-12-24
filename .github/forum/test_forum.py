import unittest
from datetime import timedelta
from forum import *

class ForumTests(unittest.TestCase):
    def test_window(self):
        start=datetime.fromisoformat('2026-12-25T08:00:00+11:00')
        self.assertIsNone(slot(start-timedelta(minutes=1)))
        self.assertEqual(slot(start),(0,0))
        self.assertEqual(slot(start+timedelta(days=29,hours=12)),(29,6))
        self.assertIsNone(slot(start+timedelta(days=30)))
    def test_rotation(self):
        topics=set()
        speakers=set()
        for day in range(30):
            for shift in (0,2,4):
                i,owner,title,tip=plan(day,shift)
                j,original,second,text=plan(day,shift+1)
                self.assertEqual((i,title,tip),(original,second,text))
                self.assertNotEqual(i,j)
                self.assertIn(SIGN,signed(j,text))
                self.assertLessEqual(len(title),120)
                topics.add(title)
                speakers.add(j)
        self.assertEqual(len(topics),90)
        self.assertEqual(len(speakers),5)
    def test_weekly(self):
        for week in range(5):
            i,owner,title,tip=plan(week*7,2)
            self.assertEqual((i,owner,title),(5+week,5+week,WEEKLY[week][1]))
            self.assertEqual(plan(week*7,3),(4,owner,title,tip))
            self.assertIn(SIGN,signed(i,WEEKLY[week][2]))
    def test_resources(self):
        self.assertEqual(resource('Where can I find a travel calculator?')[0],1)
        self.assertIsNone(resource('Should I stop treatment?'))
        self.assertIsNone(resource('Where can I find a travel calculator and sample report?'))
    def test_identity(self):
        from unittest.mock import Mock
        page=Mock(url=BASE+'/new')
        page.get_by_role.return_value.get_attribute.return_value='/community/u/SarahM'
        verify(page,0)
        with self.assertRaises(RuntimeError): verify(page,1)
    def test_no_duplicate(self):
        from unittest.mock import patch,Mock
        title=plan(0,0)[2]
        with patch.dict(os.environ,{'EVA_SARAHM':'fixture'},clear=True),patch('forum.login'),patch('forum.listing',return_value={'/t/id':title}),patch('forum.post') as send:
            run(Mock(),(0,0))
            send.assert_not_called()
if __name__=='__main__': unittest.main()
