import { Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from 'src/organization/entities/organization.entity';

export class OrganizationsSeeder implements Seeder {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
  ) {}

  async seed(): Promise<any> {
    const organizations = [
      { name: 'Telecommunications Directorate' },
      { name: 'Health Directorate' },
      { name: 'Water and Sewage Directorate' },
      { name: 'Electricity Directorate' },
      { name: 'Transportation Directorate' },
    ];

    for (const org of organizations) {
      const exists = await this.orgRepository.findOne({ where: { name: org.name } });
      if (!exists) {
        await this.orgRepository.save(org);
        console.log(`✅ Organization created: ${org.name}`);
      } else {
        console.log(`ℹ️ Organization already exists: ${org.name}`);
      }
    }

    console.log('\n✅ All organizations seeded successfully!\n');
  }

  async drop(): Promise<any> {
    return this.orgRepository.delete({});
  }
}
