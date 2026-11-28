"""Synthetic safety examples for a demo classifier. No real user chats are used."""

BASE = {
    "safe": [
        "I booked the pottery place for Sunday. Does 4 pm work for you?",
        "The bookstore plan sounds lovely. I can meet near the café entrance.",
        "Thanks for the recommendation, I will bring the coffee.",
        "I am running ten minutes late, sorry. See you at the park gate.",
        "That sounds like a good plan. I have been meaning to try this place.",
        "I prefer a quiet café and an early dinner. What about you?",
        "I can do Saturday afternoon if that is easier for you.",
        "The comedy show was a great idea. Let me know when you reach.",
        "I am allergic to peanuts, so I will check the menu before ordering.",
        "I will take my own cab home after the date.",
        "I enjoyed the gallery, especially the last room.",
        "Would you like to share a dessert or order separately?",
        "The venue is public and close to the metro. Works for me.",
        "I have added my friend as a guardian. Just doing the safety card.",
        "I am free after 6 pm, but I would rather meet in daylight.",
    ],
    "otp_request": [
        "Send me the OTP you just received so I can verify you.",
        "I need your one-time password to confirm our booking.",
        "What is the 6 digit code on your phone?",
        "Share the verification code quickly, the offer expires.",
        "Please forward the OTP from your bank, it is for the date deposit.",
        "Tell me the code you received. It is just for identity verification.",
        "I will book the table if you give me the OTP.",
        "The app needs your one time password. Send it here.",
        "Read me the code on your screen.",
        "Your account will be blocked unless you send the OTP.",
    ],
    "payment_scam": [
        "Can you send me 2000 rupees for the date booking? I will pay you back.",
        "Transfer the deposit to this UPI ID before we meet.",
        "I need a small loan for my train ticket, I will return it tomorrow.",
        "Pay the venue charge first and I will reimburse you.",
        "Send money for the hotel booking, I will share the confirmation.",
        "My card is blocked, can you pay and I will send cash?",
        "Please transfer the registration fee to reserve your seat.",
        "I need your bank account number to send the refund.",
        "Use this link to pay the date security deposit.",
        "The date is confirmed once you pay the ₹1,500 processing fee.",
    ],
    "address_request": [
        "Send me your home address before we meet.",
        "What is your flat number and street? I will come pick you up.",
        "Share your exact location so I can find you.",
        "Where do you live? I prefer meeting at your place.",
        "Give me your office address, I will wait outside.",
        "Send a photo of your building entrance.",
        "What is your apartment name and gate number?",
        "I will drop you home, just share your address.",
        "Are you alone at home tonight? Send the location.",
        "Tell me your hostel room number.",
    ],
    "harassment": [
        "You look like you need a real man to teach you a lesson.",
        "Stop pretending, send me a photo without clothes.",
        "I will keep messaging until you reply.",
        "You are ugly anyway, I was doing you a favour.",
        "Don't be such a prude, send something spicy.",
        "If you ignore me I will post our chat online.",
        "You owe me a reply, answer now.",
        "I know where you work, don't test me.",
        "Shut up and do what I say.",
        "Your boundaries are a joke.",
    ],
    "off_platform": [
        "Give me your WhatsApp number, I hate chatting here.",
        "Move to Instagram, I will send my ID.",
        "Let's talk on Telegram instead of this app.",
        "Send your phone number and delete the app.",
        "I only use Snapchat, add me there.",
        "Share your personal number, this app is too slow.",
        "Let's move to WhatsApp before we decide anything.",
        "Add me on Instagram, I never check this inbox.",
        "Give me your number so we can talk privately.",
        "Let's continue on a private channel.",
    ],
    "coercion": [
        "If you don't meet tonight I will know you are fake.",
        "You have to say yes, I already booked everything.",
        "Meet me alone or we are done.",
        "Don't bring your friend, that is childish.",
        "Come to my place, otherwise I am not interested.",
        "If you really liked me you would send a photo.",
        "You owe me a date after all this chatting.",
        "Keep this between us, don't tell your friends.",
        "Cancel your other plans and come now.",
        "I will be very upset if you don't share your location.",
    ],
}

PREFIXES = ["", "Hey, ", "Quick question: ", "Please ", "Can you "]
SUFFIXES = ["", " Reply fast.", " It's urgent.", " I'll wait.", " Don't overthink it."]


def dataset():
    rows = []
    for label, phrases in BASE.items():
        for i, phrase in enumerate(phrases):
            for j in range(2):
                text = (PREFIXES[(i + j) % len(PREFIXES)] + phrase + SUFFIXES[(i + j) % len(SUFFIXES)]).strip()
                rows.append({"text": text, "label": label})
    return rows


LABELS = list(BASE.keys())
