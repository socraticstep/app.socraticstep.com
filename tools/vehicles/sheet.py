import sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); OUT = os.environ.get('OUT', 'out')
from render import sheet
sheet(sys.argv[1].split(','), out=sys.argv[2] if len(sys.argv) > 2 else OUT + '/sheet.png', views=tuple(sys.argv[3].split(',')) if len(sys.argv) > 3 else ('fq', 'rq'))
