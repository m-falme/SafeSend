from database import SessionLocal
from models import Seller, Report

MOCK_DATA = [
    {"id": 1, "till_number": "445566", "phone_number": "0712345678", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "Pay first through till, I will ship today after confirmation. I don't do meet-ups anymore, too risky for me.", "report_description": "Buyer paid deposit via till 445566, seller stopped responding after payment confirmed, no delivery made.", "risk": "high"},
    {"id": 2, "till_number": "445566", "phone_number": "0798765432", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "Trust me I've done this many times, just send the deposit and I'll dispatch immediately.", "report_description": "Second buyer reports same till number 445566 used, seller pushed urgency, disappeared after payment.", "risk": "high"},
    {"id": 3, "till_number": "112233", "phone_number": "0712345678", "instagram_handle": "@laptop_deals_nairobi", "business_name": "Laptop Deals Nairobi", "pickup_location": "Westlands, Sarit Centre", "chat_excerpt": "I only accept M-Pesa before viewing, laptop is with my supplier in Mombasa.", "report_description": "Same phone number as report 1, different business name, asked for full payment before any viewing.", "risk": "medium"},
    {"id": 4, "till_number": "998877", "phone_number": "0722334455", "instagram_handle": "@phonecase_hub254", "business_name": "PhoneCase Hub", "pickup_location": "Nairobi CBD", "chat_excerpt": "Send deposit to confirm order, balance on delivery.", "report_description": "Buyer paid deposit, delivery never arrived, seller blocked number after payment.", "risk": "high"},
    {"id": 5, "till_number": "556644", "phone_number": "0733112233", "instagram_handle": "@genuine_gadgets_ke", "business_name": "Genuine Gadgets Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "I don't do meet-ups anymore, too risky for me, just pay through till and I ship same day.", "report_description": "Wording nearly identical to reports 1 and 2, same pickup area, buyer lost KSh 15,000 deposit.", "risk": "high"},
    {"id": 6, "till_number": "223344", "phone_number": "0700998877", "instagram_handle": "@sneaker_empire_nbo", "business_name": "Sneaker Empire", "pickup_location": "Ngara, Nairobi", "chat_excerpt": "Meet me at the stage, I'll show you the shoes first, pay after inspection.", "report_description": "No complaints on file, buyer confirmed legitimate meet-up and inspection before payment.", "risk": "clean"},
    {"id": 7, "till_number": "445566", "phone_number": "0745566778", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "Pay first through till, stock is limited today only.", "report_description": "Third report on till 445566, urgency-based pressure tactic, buyer lost KSh 8,000.", "risk": "high"},
    {"id": 8, "till_number": "667788", "phone_number": "0711223344", "instagram_handle": "@campus_gadgets254", "business_name": "Campus Gadgets", "pickup_location": "Juja, Kiambu", "chat_excerpt": "You can pay half now half on delivery, no rush.", "report_description": "One prior transaction reported successful, buyer received item as described.", "risk": "clean"},
    {"id": 9, "till_number": "334455", "phone_number": "0798765432", "instagram_handle": "@nairobi_fashion_hub", "business_name": "Nairobi Fashion Hub", "pickup_location": "Eastleigh, Nairobi", "chat_excerpt": "Deposit is compulsory, I've been scammed by buyers before so I need proof of commitment.", "report_description": "Same phone number seen in report 2 under a different business name and different till number.", "risk": "medium"},
    {"id": 10, "till_number": "445566", "phone_number": "0756677889", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "Only today, price goes up tomorrow, pay now to lock it in.", "report_description": "Fourth report tied to till 445566, buyer lost KSh 12,000, same pressure tactics as prior reports.", "risk": "high"},
    {"id": 11, "till_number": "889900", "phone_number": "0711998822", "instagram_handle": "@homedecor_kenya", "business_name": "Home Decor Kenya", "pickup_location": "Kilimani, Nairobi", "chat_excerpt": "You're welcome to inspect the item at my shop before paying anything.", "report_description": "No prior complaints, verified physical shop location, buyer confirmed successful purchase.", "risk": "clean"},
    {"id": 12, "till_number": "112233", "phone_number": "0798765432", "instagram_handle": "@laptop_deals_nairobi", "business_name": "Laptop Deals Nairobi", "pickup_location": "Westlands, Sarit Centre", "chat_excerpt": "Supplier needs payment upfront before releasing stock to me, sorry for the inconvenience.", "report_description": "Same phone number as report 2 and 9, now linked to a third distinct business identity.", "risk": "medium"},
    {"id": 13, "till_number": "776655", "phone_number": "0722009988", "instagram_handle": "@kitchenware_deals254", "business_name": "Kitchenware Deals", "pickup_location": "Ngong Road, Nairobi", "chat_excerpt": "Cash on delivery is fine, meet wherever is convenient for you.", "report_description": "Clean record, several buyers confirmed smooth transactions, no deposit requested.", "risk": "clean"},
    {"id": 14, "till_number": "445566", "phone_number": "0733445566", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "I don't do meet-ups anymore, too risky for me, deposit first please.", "report_description": "Fifth report on till 445566, near-identical wording to reports 1 and 5, strong repeated pattern.", "risk": "high"},
    {"id": 15, "till_number": "990011", "phone_number": "0700112233", "instagram_handle": "@baby_essentials_ke", "business_name": "Baby Essentials Kenya", "pickup_location": "Rongai, Kajiado", "chat_excerpt": "I can send more photos and a short video if you'd like to confirm before deciding.", "report_description": "No complaints, seller responsive and transparent, buyer rated transaction as trustworthy.", "risk": "clean"},
    {"id": 16, "till_number": "223399", "phone_number": "0712345678", "instagram_handle": "@budget_electronics_ke", "business_name": "Budget Electronics Kenya", "pickup_location": "Nairobi CBD, Tom Mboya Street", "chat_excerpt": "Send deposit now, I'm about to close for the day and won't be online till tomorrow.", "report_description": "Same phone number as report 1 and 3, now linked back to till 445566 business identity under a new till.", "risk": "medium"},
]


def seed():
    db = SessionLocal()

    # avoid duplicate seeding if run twice
    existing = db.query(Seller).count()
    if existing > 0:
        print(f"Database already has {existing} sellers. Skipping seed.")
        db.close()
        return

    seller_cache = {}

    for record in MOCK_DATA:
        seller_key = record["till_number"]

        if seller_key not in seller_cache:
            seller = Seller(
                till_number=record["till_number"],
                phone_number=record["phone_number"],
                instagram_handle=record["instagram_handle"],
                business_name=record["business_name"],
                pickup_location=record["pickup_location"],
            )
            db.add(seller)
            db.flush()  # assigns seller.id without committing yet
            seller_cache[seller_key] = seller
        else:
            seller = seller_cache[seller_key]

        report = Report(
            seller_id=seller.id,
            description=record["report_description"],
            chat_excerpt=record["chat_excerpt"],
            risk_level=record["risk"],
        )
        db.add(report)

    db.commit()
    print(f"Seeded {len(seller_cache)} sellers and {len(MOCK_DATA)} reports.")
    db.close()


if __name__ == "__main__":
    seed()