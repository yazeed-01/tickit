import { PrismaClient, Role, EventType, Category, EventStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.reservation.deleteMany();
  await prisma.waitlist.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@university.edu',
      password: hashedPassword,
      faculty: 'Administration',
      department: 'IT',
      admissionYear: 2020,
      role: Role.ADMIN,
    },
  });

  // Create Organizers
  const organizer1 = await prisma.user.create({
    data: {
      name: 'Dr. Sarah Mitchell',
      email: 'organizer@university.edu',
      password: hashedPassword,
      faculty: 'Faculty of Computing',
      department: 'Computer Science',
      admissionYear: 2018,
      role: Role.ORGANIZER,
    },
  });

  const organizer2 = await prisma.user.create({
    data: {
      name: 'Prof. James Chen',
      email: 'organizer2@university.edu',
      password: hashedPassword,
      faculty: 'Faculty of Engineering',
      department: 'Electrical Engineering',
      admissionYear: 2015,
      role: Role.ORGANIZER,
    },
  });

  // Create Students
  const students = await Promise.all([
    prisma.user.create({ data: { name: 'Ahmed Al-Rashidi', email: 'student1@university.edu', password: hashedPassword, faculty: 'Faculty of Computing', department: 'Computer Science', admissionYear: 2023, role: Role.STUDENT } }),
    prisma.user.create({ data: { name: 'Fatima Al-Zahra', email: 'student2@university.edu', password: hashedPassword, faculty: 'Faculty of Business', department: 'Marketing', admissionYear: 2022, role: Role.STUDENT } }),
    prisma.user.create({ data: { name: 'Mohammed Hassan', email: 'student3@university.edu', password: hashedPassword, faculty: 'Faculty of Engineering', department: 'Mechanical Engineering', admissionYear: 2024, role: Role.STUDENT } }),
  ]);

  // Create Events
  const now = new Date();
  const future = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const events = await Promise.all([
    prisma.event.create({
      data: {
        title: 'Introduction to Machine Learning Workshop',
        description: 'A hands-on workshop covering ML fundamentals, Python libraries, and real-world applications. No prior experience required. Bring your laptop!',
        organizerId: organizer1.id,
        department: 'Computer Science',
        date: future(3),
        location: 'Building A, Room 101',
        lat: 24.7136,
        lng: 46.6753,
        capacity: 30,
        seatsLeft: 30,
        category: Category.TECHNICAL,
        type: EventType.WORKSHOP,
        status: EventStatus.OPEN,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Annual CS Department Seminar: AI in Healthcare',
        description: 'Join industry experts as they discuss the transformative impact of artificial intelligence on modern healthcare systems.',
        organizerId: organizer1.id,
        department: 'Computer Science',
        date: future(7),
        location: 'Main Auditorium',
        lat: 24.7140,
        lng: 46.6760,
        capacity: 200,
        seatsLeft: 200,
        category: Category.EDUCATIONAL,
        type: EventType.SEMINAR,
        status: EventStatus.OPEN,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Engineering Student Club Social Night',
        description: 'A casual evening for engineering students to network, make friends, and enjoy food and activities together.',
        organizerId: organizer2.id,
        department: 'Engineering Club',
        date: future(5),
        location: 'Student Center, Hall B',
        capacity: 80,
        seatsLeft: 80,
        category: Category.SOCIAL,
        type: EventType.CLUB_SOCIAL,
        status: EventStatus.OPEN,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Inter-Faculty Basketball Tournament',
        description: 'Annual basketball tournament open to all university students. Form your team and register!',
        organizerId: organizer2.id,
        department: 'Sports Club',
        date: future(10),
        location: 'University Sports Complex',
        capacity: 100,
        seatsLeft: 100,
        category: Category.SPORTS,
        type: EventType.SPORTS_ACTIVITY,
        status: EventStatus.OPEN,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Web Development Bootcamp',
        description: 'Intensive 1-day bootcamp covering React, Node.js, and deploying your first web application. Seats are limited!',
        organizerId: organizer1.id,
        department: 'Computer Science',
        date: future(2),
        location: 'Computer Lab 3, Building C',
        capacity: 20,
        seatsLeft: 3,
        category: Category.TECHNICAL,
        type: EventType.WORKSHOP,
        status: EventStatus.OPEN,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Cultural Exchange Festival',
        description: 'Celebrate diversity! Students from all backgrounds showcase their culture through food, music, dance, and art.',
        organizerId: organizer2.id,
        department: 'Student Affairs',
        date: future(14),
        location: 'University Main Plaza',
        capacity: 500,
        seatsLeft: 500,
        category: Category.CULTURAL,
        type: EventType.CLUB_SOCIAL,
        status: EventStatus.OPEN,
      },
    }),
  ]);

  console.log(`✅ Created ${events.length} events`);
  console.log('\n🔑 Demo credentials:');
  console.log('  Admin:     admin@university.edu / password123');
  console.log('  Organizer: organizer@university.edu / password123');
  console.log('  Student:   student1@university.edu / password123');
  console.log('\n✅ Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
