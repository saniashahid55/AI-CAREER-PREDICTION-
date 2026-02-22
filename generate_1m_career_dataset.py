import pandas as pd
import random
import numpy as np

# Configuration
NUM_ROWS = 1_000_000
OUTPUT_FILE = "career_prediction_tech_dataset_500mb.csv"

# 150 Pakistani Male Names
male_names = [
    'Ahmed', 'Ali', 'Hassan', 'Usman', 'Bilal', 'Zaid', 'Saad', 'Imran', 'Tariq', 'Kashif',
    'Faisal', 'Khalid', 'Owais', 'Zeeshan', 'Farhan', 'Salman', 'Yasir', 'Rehan', 'Sameer', 'Aamir',
    'Rashid', 'Noman', 'Danish', 'Waqas', 'Asad', 'Hammad', 'Adil', 'Shoaib', 'Talha', 'Naveed',
    'Kamran', 'Junaid', 'Shahid', 'Sami', 'Umair', 'Moazzam', 'Hamza', 'Taimoor', 'Waleed', 'Shayan',
    'Furqan', 'Mubashir', 'Qasim', 'Adeel', 'Zohaib', 'Ayaz', 'Nabeel', 'Raheel', 'Shahzaib', 'Abdullah',
    'Obaid', 'Arsalan', 'Haseeb', 'Atif', 'Sarfaraz', 'Taha', 'Abbas', 'Irfan', 'Faizan', 'Babar',
    'Ahsan', 'Zubair', 'Shuja', 'Sultan', 'Omer', 'Anas', 'Raza', 'Mehmood', 'Munir', 'Rameez',
    'Ehtesham', 'Saif', 'Awais', 'Maaz', 'Shafiq', 'Asim', 'Nashit', 'Ilyas', 'Shabbir', 'Shahbaz',
    'Waqaar', 'Fahad', 'Rafay', 'Arham', 'Hanzala', 'Zarar', 'Nashit', 'Fida', 'Sarmad', 'Aqib',
    'Yameen', 'Sufyan', 'Touqeer', 'Jibran', 'Basit', 'Haroon', 'Kabeer', 'Abdul Rehman', 'Ziyad', 'Daniyal',
    'Rayan', 'Haider', 'Shamil', 'Ihsan', 'Adnan', 'Khurram', 'Usama', 'Javed', 'Amir', 'Waqar',
    'Saqlain', 'Shan', 'Momin', 'Hashir', 'Haris', 'Rohail', 'Rayyan', 'Shoaib', 'Fardeen', 'Zayan',
    'Tanzeel', 'Hussain', 'Wasiq', 'Rehman', 'Furqan', 'Ali Raza', 'Moiz', 'Laeeq', 'Abdul Wahab', 'Zarar'
]

# 150 Pakistani Female Names
female_names = [
    'Ayesha', 'Fatima', 'Zainab', 'Hira', 'Maryam', 'Sana', 'Iqra', 'Laiba', 'Khadija', 'Amna',
    'Hafsa', 'Saba', 'Rida', 'Maham', 'Noor', 'Mahnoor', 'Sania', 'Nimra', 'Areeba', 'Zoya',
    'Mehak', 'Aqsa', 'Bushra', 'Muneeba', 'Shiza', 'Ramsha', 'Kinza', 'Alina', 'Tuba', 'Yusra',
    'Eman', 'Neha', 'Komal', 'Sidra', 'Nida', 'Anum', 'Hania', 'Fiza', 'Aleena', 'Aqsa',
    'Sadia', 'Fareeha', 'Rubab', 'Huda', 'Mahira', 'Anusha', 'Minahil', 'Aiman', 'Nimrah', 'Asma',
    'Samreen', 'Nashwa', 'Isha', 'Shanzay', 'Urooj', 'Ifrah', 'Lubna', 'Rameen', 'Maheen', 'Nawal',
    'Mehwish', 'Zarmeena', 'Javeria', 'Aysha', 'Tooba', 'Areej', 'Sundas', 'Fakhra', 'Amina', 'Anabia',
    'Rania', 'Iffat', 'Huma', 'Nashit', 'Humna', 'Nargis', 'Nashrah', 'Naureen', 'Faiza', 'Nayab',
    'Sanaullah', 'Zulekha', 'Shagufta', 'Ghazal', 'Tahira', 'Ruqaiya', 'Shehla', 'Nashmia', 'Sundar', 'Warda',
    'Batool', 'Sadia Bano', 'Husna', 'Nazish', 'Alishba', 'Sumaira', 'Tayyaba', 'Kanza', 'Rimsha', 'Tanzeela',
    'Rubina', 'Fouzia', 'Sobia', 'Rahat', 'Sajida', 'Ujala', 'Amber', 'Zeenat', 'Rabia', 'Fariha',
    'Sahar', 'Tanzeela', 'Sheza', 'Gulnaz', 'Farzana', 'Roshan', 'Shamim', 'Shireen', 'Afshan', 'Sughra'
]

# 150-200 Distinct Student Tech Projects (Easy to Medium)
project_titles = [
    'Online Attendance System', 'Library Management System', 'Online Voting System', 'Blood Donation Portal',
    'E-commerce Store with Laravel', 'Food Delivery App', 'Student Feedback System', 'Hotel Booking System',
    'Weather Forecasting App', 'Online Examination Portal', 'Blog CMS with React', 'Portfolio Website',
    'Quiz App with JavaScript', 'Secure Chat Application', 'Digital Diary', 'Expense Tracker',
    'Parking Management System', 'Lost and Found Portal', 'Pet Adoption Platform', 'Online Banking System',
    'Pharmacy Inventory System', 'Travel Planner App', 'Virtual Classroom', 'Learning Management System',
    'Bus Ticket Booking System', 'Smart To-Do List', 'Voice Controlled Assistant', 'QR Code Generator',
    'PDF Splitter & Merger', 'Machine Learning Stock Predictor', 'News Aggregator', 'Cyberbullying Detection',
    'IoT Door Lock System', 'Smart Waste Management', 'Diabetes Prediction App', 'Skin Disease Detection',
    'Fake News Detector', 'Object Detection Tool', 'Resume Classifier with ML', 'Medical Diagnosis System',
    'AI Chatbot for Students', 'Self-learning Flashcards', 'Freelance Job Portal', 'Handwriting Recognition',
    'Plant Disease Classifier', 'Loan Eligibility Predictor', 'Secure File Storage', 'Air Quality Monitor',
    'Mental Health Tracker', 'Online Grocery Store', 'Course Registration System', 'Online Portfolio Builder',
    'Sales Prediction Dashboard', 'Remote Proctoring System', 'Digital Signature Verifier',
    'Face Mask Detector', 'AI Interview Bot', 'Python Web Crawler', 'Driving School App',
    'Fitness Tracker App', 'E-learning Quiz Game', 'Voice Emotion Detector', 'Personal Budget Planner',
    'Game using Pygame', 'COVID Tracker App', 'Smart Mirror Interface', 'PDF Resume Builder',
    'Study Group Finder', 'Blockchain-based Certificate System', 'Open Source Contributor Tracker',
    'Computer Vision Virtual Mouse', 'Facial Expression Recognition', 'Online Car Rental App',
    'Retail Billing System', 'Cybersecurity Lab Simulator', 'AI Resume Evaluator', 'Bug Tracking System',
    'Alumni Connect Platform', 'Video Call Web App', 'ML-based Career Predictor', 'Drowsiness Detection App',
    'AI Code Reviewer', 'Digital Complaint Portal', 'College Event Scheduler', 'Social Media Analyzer',
    'Code Sharing Platform', 'Secure Notes App', 'Blockchain Fundraiser', 'NLP-based FAQ Bot',
    'Digital Art Gallery', 'IoT Smart Garden', 'ML Personality Profiler', 'College Finder App',
    'Local Marketplace App', 'Real-Time Whiteboard', 'Parking Spot Detector', 'Typing Speed Analyzer',
    'Time Tracker for Freelancers', 'Online Survey Tool', 'Digital Business Card Generator',
    'Text-to-Speech Reader', 'Online Quiz Battle Game', 'AI Presentation Coach', 'Virtual Library Explorer'
]

# Other attributes
career_targets = [
    'Software Engineer', 'Data Scientist', 'AI Engineer', 'Cybersecurity Analyst',
    'Web Developer', 'Mobile App Developer', 'DevOps Engineer', 'Cloud Architect',
    'ML Engineer', 'UI/UX Designer', 'Backend Developer', 'Frontend Developer',
    'Network Administrator', 'Systems Analyst', 'IT Support Specialist',
    'Database Administrator', 'Game Developer', 'Data Engineer', 'Product Manager', 'Security Engineer'
]

skills_list = [
    'Python', 'Java', 'C++', 'C#', 'JavaScript', 'HTML', 'CSS', 'React', 'Angular', 'Node.js',
    'Django', 'Flask', 'SQL', 'MongoDB', 'Firebase', 'Machine Learning', 'Deep Learning',
    'Computer Vision', 'Natural Language Processing', 'Data Analysis', 'Data Visualization',
    'Git', 'Docker', 'Kubernetes', 'Linux', 'Networking', 'Cybersecurity', 'Penetration Testing',
    'DevOps', 'CI/CD', 'REST APIs', 'GraphQL', 'Cloud Computing', 'AWS', 'Azure', 'GCP'
]

personality_types = ['INTJ', 'ENTP', 'INFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTP', 'ESFP']
dna_traits = ['Logical Thinker', 'Creative Thinker', 'Fast Learner', 'High Memory', 'Analytical Mind']
emotional_reactions = ['Happy', 'Excited', 'Neutral', 'Uninterested']

columns = [
    'Name', 'Gender', 'GPA', 'Skills', 'Internship Count', 'Projects',
    'Personality Type', 'DNA Cognitive Trait', 'Emotional Reaction', 'Target Career'
]

# Generator
def generate_rows(n):
    data = []
    for _ in range(n):
        gender = random.choice(['Male', 'Female'])
        name = random.choice(male_names if gender == 'Male' else female_names)
        gpa = round(random.uniform(2.5, 4.0), 2)
        skills = ', '.join(random.sample(skills_list, k=random.randint(5, 7)))
        internship = random.randint(0, 3)
        projects = ', '.join(random.sample(project_titles, k=random.randint(2, 4)))
        personality = random.choice(personality_types)
        dna = random.choice(dna_traits)
        emotion = random.choice(emotional_reactions)
        career = random.choice(career_targets)

        data.append([
            name, gender, gpa, skills, internship, projects,
            personality, dna, emotion, career
        ])
    return pd.DataFrame(data, columns=columns)

# Run & Save
print("Generating 1 million tech-only records (~500MB)...")
df = generate_rows(NUM_ROWS)
df.to_csv(OUTPUT_FILE, index=False)
print(f"✅ Dataset saved as {OUTPUT_FILE}")
