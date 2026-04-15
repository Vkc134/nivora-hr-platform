import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from datetime import datetime
from uuid import uuid4
import os
from dotenv import load_dotenv

# Import models
from app.models import CMSPage, CMSAsset, User

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def seed_cms():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[CMSPage, CMSAsset, User]
    )

    # Get an admin user to be the 'updated_by'
    admin = await User.find_one(User.role == "admin")
    if not admin:
        print("No admin user found. Please create an admin account first.")
        return

    print("Seeding CMS Pages...")
    pages = [
        {
            "slug": "home",
            "title": "Home Page",
            "content_html": "<h1>Welcome to Nexzibyte</h1><p>Your AI-powered career journey starts here.</p>",
            "seo_title": "Nexzibyte - Home",
            "seo_description": "AI-powered job matching and career guidance."
        },
        {
            "slug": "about",
            "title": "About Us",
            "content_html": "<h1>About Our Platform</h1><p>We use advanced AI to help you find the perfect job.</p>",
            "seo_title": "About - Nexzibyte",
            "seo_description": "Learn more about our mission and technology."
        },
        {
            "slug": "privacy",
            "title": "Privacy Policy",
            "content_html": "<h1>Privacy Policy</h1><p>Your data is safe with us.</p>",
            "seo_title": "Privacy - Nexzibyte",
            "seo_description": "Our commitment to your privacy."
        }
    ]

    for p in pages:
        existing = await CMSPage.find_one(CMSPage.slug == p["slug"])
        if not existing:
            page = CMSPage(**p, updated_by=admin.id, updated_at=datetime.utcnow())
            await page.insert()
            print(f" Created page: {p['title']}")
        else:
            print(f" Page {p['title']} already exists.")

    print("Seeding CMS Assets...")
    assets = [
        {
            "type": "banner",
            "image_url": "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200",
            "linked_page": "home",
            "active_flag": True
        },
        {
            "type": "logo",
            "image_url": "https://api.dicebear.com/7.x/initials/svg?seed=CC",
            "linked_page": "home",
            "active_flag": True
        },
        {
            "type": "hero_image",
            "image_url": "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200",
            "linked_page": "about",
            "active_flag": True
        }
    ]

    for a in assets:
        existing = await CMSAsset.find_one(CMSAsset.image_url == a["image_url"])
        if not existing:
            asset = CMSAsset(**a, created_at=datetime.utcnow())
            await asset.insert()
            print(f" Created asset: {a['type']}")
        else:
            print(f" Asset {a['type']} already exists.")

    print("Seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed_cms())
