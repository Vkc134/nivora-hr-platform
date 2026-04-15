import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from datetime import datetime
import os
from dotenv import load_dotenv

# Import models
from app.models import CMSPage, User

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def seed_all_footer_links():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[CMSPage, User]
    )

    admin = await User.find_one(User.role == "admin")
    if not admin:
        print("No admin user found.")
        return

    footer_pages = [
        # Product
        ("Features", "features", "<h1>Platform Features</h1><p>Explore our advanced AI features...</p>"),
        ("Pricing", "pricing", "<h1>Subscription Plans</h1><p>Choose the plan that fits your needs...</p>"),
        ("AI Matching", "ai-matching", "<h1>AI Matching Technology</h1><p>How our algorithms help you find the best jobs...</p>"),
        ("For Recruiters", "for-recruiters", "<h1>Solutions for Recruiters</h1><p>Streamline your hiring process...</p>"),
        
        # Resources
        ("Blog", "blog", "<h1>Nexzibyte Blog</h1><p>Latest articles and career advice...</p>"),
        ("Help Center", "help-center", "<h1>Help Center</h1><p>Find answers to your questions...</p>"),
        ("API Docs", "api-docs", "<h1>API Documentation</h1><p>Integrate our platform into your workflow...</p>"),
        ("Career Tips", "career-tips", "<h1>Career Tips & Tricks</h1><p>Boost your professional growth...</p>"),
        
        # Company
        ("About Us", "about-us", "<h1>About Nexzibyte</h1><p>Our mission and vision...</p>"),
        ("Careers", "careers", "<h1>Work With Us</h1><p>Join our team and build the future of recruitment...</p>"),
        ("Press", "press", "<h1>Press & News</h1><p>Latest announcements and media coverage...</p>"),
        ("Contact", "contact", "<h1>Contact Us</h1><p>Get in touch with our team...</p>"),
        
        # Legal
        ("Privacy Policy", "privacy-policy", "<h1>Privacy Policy</h1><p>How we handle your data...</p>"),
        ("Terms of Service", "terms-of-service", "<h1>Terms of Service</h1><p>Our platform usage terms...</p>"),
        ("Cookie Policy", "cookie-policy", "<h1>Cookie Policy</h1><p>Information about cookie usage...</p>")
    ]

    print(f"Seeding {len(footer_pages)} Footer CMS Pages...")
    for title, slug, html in footer_pages:
        existing = await CMSPage.find_one(CMSPage.slug == slug)
        if not existing:
            page = CMSPage(
                slug=slug,
                title=title,
                content_html=html,
                seo_title=f"{title} - Nexzibyte",
                seo_description=f"Information about {title.lower()} on Nexzibyte platform.",
                updated_by=admin.id,
                updated_at=datetime.utcnow()
            )
            await page.insert()
            print(f" [+] Created: {title}")
        else:
            print(f" [.] Exists: {title}")

    print("Seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed_all_footer_links())
