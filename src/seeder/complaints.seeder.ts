import { Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Complaint, ComplaintStatus } from 'src/complaint/entities/complaint.entity';
import { User } from 'src/user/entities/user.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { UserRole } from 'src/user/user-role.enum';

export class ComplaintsSeeder implements Seeder {
  constructor(
    @InjectRepository(Complaint)
    private readonly complaintRepository: Repository<Complaint>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
    @InjectRepository(ComplaintType)
    private readonly typeRepository: Repository<ComplaintType>,
  ) {}

  async seed(): Promise<any> {
    // جلب المستخدمين العاديين
    const regularUsers = await this.userRepository.find({
      where: { role: UserRole.USER },
    });

    if (regularUsers.length === 0) {
      console.log('⚠️ No regular users found. Please seed users first.');
      return;
    }

    // جلب المنظمات
    const orgs = await this.orgRepository.find({ relations: ['users'] });

    if (orgs.length === 0) {
      console.log('⚠️ No organizations found. Please seed organizations first.');
      return;
    }

    // مواقع متنوعة في سوريا
    const locations = [
      { lat: 33.5138, lng: 36.2765, label: 'Damascus City Center' },
      { lat: 33.5102, lng: 36.2913, label: 'Mezzeh, Damascus' },
      { lat: 33.5020, lng: 36.3118, label: 'Kafr Sousa, Damascus' },
      { lat: 33.4925, lng: 36.3214, label: 'Abu Rummaneh, Damascus' },
      { lat: 33.5233, lng: 36.2658, label: 'Muhajreen, Damascus' },
      { lat: 36.2021, lng: 37.1343, label: 'Aleppo City Center' },
      { lat: 34.7394, lng: 36.7163, label: 'Homs City Center' },
    ];

    // وصف الشكاوى
    const complaintDescriptions = {
      'Telecommunications Directorate': [
        'Internet service has been completely down for 3 days in our area. Need urgent fix.',
        'Very slow internet speed, unable to work from home. Speed is less than 1 Mbps.',
        'Received incorrect bill with charges for services I did not subscribe to.',
        'No mobile network coverage in our neighborhood for the past week.',
        'Fiber optic installation was promised 2 months ago but nothing happened yet.',
      ],
      'Health Directorate': [
        'Waited 4 hours at the emergency room without being seen by a doctor.',
        'Hospital staff were very rude and unprofessional during my visit.',
        'Essential medications for chronic diseases are not available at the pharmacy.',
        'Medical equipment in the hospital appears old and not properly maintained.',
        'Appointment booking system is not working, cannot schedule visits.',
      ],
      'Water and Sewage Directorate': [
        'No water supply for 5 days. Entire neighborhood is affected.',
        'Water pressure is very low, cannot fill water tanks on upper floors.',
        'Water coming from taps has strange color and smell, concerned about safety.',
        'Sewage overflow in the street causing health hazards and bad smell.',
        'Water meter reading is incorrect, being charged for usage we did not consume.',
      ],
      'Electricity Directorate': [
        'Frequent power cuts, 8-10 hours per day without electricity.',
        'Voltage fluctuations damaging household appliances and electronics.',
        'Electricity meter stopped working but still receiving bills.',
        'Street lights not working for months, area is very dark at night.',
        'Electricity bill amount is unreasonably high compared to actual usage.',
      ],
      'Transportation Directorate': [
        'Buses on route 25 are always late by 30-45 minutes.',
        'Bus route does not serve our area despite high demand.',
        'Bus driver was driving recklessly and rudely refused to stop at designated stops.',
        'Buses are overcrowded and in poor condition, safety concern.',
        'Bus schedule changed without any prior notice to passengers.',
      ],
    };

    let complaintCount = 0;

    for (const org of orgs) {
      // جلب أنواع الشكاوى للمنظمة
      const types = await this.typeRepository.find({
        where: { organization: { id: org.id } },
      });

      if (types.length === 0) {
        console.log(`⚠️ No complaint types found for ${org.name}`);
        continue;
      }

      // جلب موظفي المنظمة
      const employees = org.users || [];

      const descriptions = complaintDescriptions[org.name] || [
        'General service issue that needs attention.',
        'Problem with service quality.',
        'Request for improvement.',
      ];

      // إنشاء 5-8 شكاوى لكل منظمة
      const numComplaints = Math.floor(Math.random() * 4) + 5; // 5-8 شكاوى

      for (let i = 0; i < numComplaints; i++) {
        const randomUser = regularUsers[Math.floor(Math.random() * regularUsers.length)];
        const randomType = types[Math.floor(Math.random() * types.length)];
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        const randomDescription = descriptions[i % descriptions.length];

        // توزيع حالات الشكاوى
        let status: ComplaintStatus;
        let assignedTo: User | null = null;

        const statusRand = Math.random();
        if (statusRand < 0.3) {
          status = ComplaintStatus.PENDING;
          // بعض الشكاوى المعلقة تكون مسندة
          if (Math.random() > 0.5 && employees.length > 0) {
            assignedTo = employees[Math.floor(Math.random() * employees.length)];
          }
        } else if (statusRand < 0.6) {
          status = ComplaintStatus.IN_PROGRESS;
          // الشكاوى قيد المعالجة دائماً مسندة
          if (employees.length > 0) {
            assignedTo = employees[Math.floor(Math.random() * employees.length)];
          }
        } else if (statusRand < 0.85) {
          status = ComplaintStatus.RESOLVED;
          // الشكاوى المحلولة كانت مسندة
          if (employees.length > 0) {
            assignedTo = employees[Math.floor(Math.random() * employees.length)];
          }
        } else {
          status = ComplaintStatus.REJECTED;
        }

        const complaint = this.complaintRepository.create({
          description: randomDescription,
          status: status,
          location: randomLocation,
          organization: org,
          type: randomType,
          user: randomUser,
          assignedTo: assignedTo,
        });

        await this.complaintRepository.save(complaint);
        complaintCount++;

        console.log(
          `✅ Complaint created: ${status} for ${org.name} (${randomType.name})`,
        );
      }
    }

    console.log(`\n✅ ${complaintCount} complaints seeded successfully!\n`);
  }

  async drop(): Promise<any> {
    return this.complaintRepository.delete({});
  }
}

