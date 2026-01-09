import { Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/user/entities/user.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { UserRole } from 'src/user/user-role.enum';

export class UsersSeeder implements Seeder {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
  ) {}

  async seed(): Promise<any> {
    const hashedPassword = await bcrypt.hash('123456', 10);

    // 1) إنشاء Admin
    const adminExists = await this.userRepository.findOne({
      where: { email: 'raghadshoaib5@gmail.com' },
    });

    if (!adminExists) {
      await this.userRepository.save({
        name: 'Admin Raghad',
        email: 'raghadshoaib5@gmail.com',
        password: hashedPassword,
        phone: '+963911111111',
        role: UserRole.ADMIN,
        isVerified: true,
        isActive: true,
      });
      console.log('✅ Admin user created: raghadshoaib5@gmail.com');
    } else {
      console.log('ℹ️ Admin already exists.');
    }

    // 2) إنشاء موظفين لكل منظمة
    const orgs = await this.orgRepository.find();
    
    const employeesByOrg = [
      // Telecommunications Directorate
      [
        { name: 'Ahmad Hassan', email: 'ahmad.telecom@gmail.com', phone: '+963912345671' },
        { name: 'Sara Mohammad', email: 'sara.telecom@gmail.com', phone: '+963912345672' },
        { name: 'Khaled Ali', email: 'khaled.telecom@gmail.com', phone: '+963912345673' },
      ],
      // Health Directorate
      [
        { name: 'Fatima Ahmed', email: 'fatima.health@gmail.com', phone: '+963912345674' },
        { name: 'Omar Youssef', email: 'omar.health@gmail.com', phone: '+963912345675' },
      ],
      // Water and Sewage Directorate
      [
        { name: 'Laila Ibrahim', email: 'laila.water@gmail.com', phone: '+963912345676' },
        { name: 'Mahmoud Saleh', email: 'mahmoud.water@gmail.com', phone: '+963912345677' },
      ],
      // Electricity Directorate
      [
        { name: 'Nour Khalil', email: 'nour.electric@gmail.com', phone: '+963912345678' },
        { name: 'Hassan Othman', email: 'hassan.electric@gmail.com', phone: '+963912345679' },
        { name: 'Mona Farid', email: 'mona.electric@gmail.com', phone: '+963912345680' },
      ],
      // Transportation Directorate
      [
        { name: 'Rana Mansour', email: 'rana.transport@gmail.com', phone: '+963912345681' },
        { name: 'Tariq Nabil', email: 'tariq.transport@gmail.com', phone: '+963912345682' },
      ],
    ];

    for (let i = 0; i < orgs.length && i < employeesByOrg.length; i++) {
      const org = orgs[i];
      const employees = employeesByOrg[i];

      for (const empData of employees) {
        const exists = await this.userRepository.findOne({
          where: { email: empData.email },
        });

        if (!exists) {
          const employee = await this.userRepository.save({
            name: empData.name,
            email: empData.email,
            password: hashedPassword,
            phone: empData.phone,
            role: UserRole.EMPLOYEE,
            isVerified: true,
            isActive: true,
          });

          // ربط الموظف بالمنظمة
          org.users = org.users || [];
          org.users.push(employee);
          await this.orgRepository.save(org);

          console.log(`✅ Employee created: ${empData.email} for ${org.name}`);
        } else {
          console.log(`ℹ️ Employee already exists: ${empData.email}`);
        }
      }
    }

    // 3) إنشاء مستخدمين عاديين
    const regularUsers = [
      { name: 'Ali Mustafa', email: 'ali.user@gmail.com', phone: '+963923456781' },
      { name: 'Huda Salem', email: 'huda.user@gmail.com', phone: '+963923456782' },
      { name: 'Youssef Karim', email: 'youssef.user@gmail.com', phone: '+963923456783' },
      { name: 'Amina Rashed', email: 'amina.user@gmail.com', phone: '+963923456784' },
      { name: 'Bashar Fawzi', email: 'bashar.user@gmail.com', phone: '+963923456785' },
      { name: 'Dima Hani', email: 'dima.user@gmail.com', phone: '+963923456786' },
      { name: 'Fadi Walid', email: 'fadi.user@gmail.com', phone: '+963923456787' },
    ];

    for (const userData of regularUsers) {
      const exists = await this.userRepository.findOne({
        where: { email: userData.email },
      });

      if (!exists) {
        await this.userRepository.save({
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          phone: userData.phone,
          role: UserRole.USER,
          isVerified: true,
          isActive: true,
        });
        console.log(`✅ User created: ${userData.email}`);
      } else {
        console.log(`ℹ️ User already exists: ${userData.email}`);
      }
    }

    console.log('\n✅ All users seeded successfully!');
    console.log('📝 Default password for all users: 123456\n');
  }

  async drop(): Promise<any> {
    return this.userRepository.delete({});
  }
}
