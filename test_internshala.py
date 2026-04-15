import urllib.request
from bs4 import BeautifulSoup

try:
    req = urllib.request.Request(
        'https://internshala.com/internships/',
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
    )
    html = urllib.request.urlopen(req).read().decode('utf-8')
    soup = BeautifulSoup(html, 'html.parser')
    print("Page Title:", soup.title.string if soup.title else "No Title")
    
    # Try finding internship titles. The structural classes change sometimes, let's look for standard text snippets or common classes
    # 'job-title-href', '.heading_4_5.profile', etc.
    internships = soup.select('.job-title-href') or soup.select('div.individual_internship_header h3.job-internship-name') or soup.find_all('h3', class_='job-internship-name')
    
    print(f"Found {len(internships)} internships on listing page.")
    if internships:
        print("First few:")
        for i, intern in enumerate(internships[:5]):
            print(f"- {intern.text.strip()}")
            
except Exception as e:
    print(f"Error: {e}")
