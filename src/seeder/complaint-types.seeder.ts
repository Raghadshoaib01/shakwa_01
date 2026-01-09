import { Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Organization } from 'src/organization/entities/organization.entity';

export class ComplaintTypesSeeder implements Seeder {
  constructor(
    @InjectRepository(ComplaintType)
    private readonly typeRepository: Repository<ComplaintType>,
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
  ) {}

  async seed(): Promise<any> {
    const orgs = await this.orgRepository.find();

    // أنواع الشكاوى لكل منظمة
    const typesByOrgName = {
      'Telecommunications Directorate': [
        'Service Outage',
        'Slow Internet Speed',
        'Billing Issue',
        'Network Coverage Problem',
      ],
      'Health Directorate': [
        'Long Waiting Time',
        'Poor Service Quality',
        'Medication Shortage',
        'Staff Behavior',
      ],
      'Water and Sewage Directorate': [
        'Water Cut Off',
        'Low Water Pressure',
        'Contaminated Water',
        'Sewage Overflow',
      ],
      'Electricity Directorate': [
        'Power Outage',
        'Voltage Fluctuation',
        'Meter Issue',
        'Billing Error',
      ],
      'Transportation Directorate': [
        'Bus Delay',
        'Route Issues',
        'Driver Behavior',
        'Vehicle Condition',
      ],
    };

    for (const org of orgs) {
      const types = typesByOrgName[org.name] || ['General Issue', 'Service Problem'];

      for (const typeName of types) {
        const exists = await this.typeRepository.findOne({
          where: { name: typeName, organization: { id: org.id } },
        });

        if (!exists) {
          await this.typeRepository.save({
            name: typeName,
            organization: org,
          });
          console.log(`✅ ComplaintType created: ${typeName} for ${org.name}`);
        } else {
          console.log(`ℹ️ ComplaintType already exists: ${typeName} for ${org.name}`);
        }
      }
    }

    console.log('\n✅ All complaint types seeded successfully!\n');
  }

  async drop(): Promise<any> {
    return this.typeRepository.delete({});
  }
}
