import { IsUUID, IsOptional, IsString, IsObject, MinLength, IsNotEmpty } from 'class-validator';

export class CreateComplaintDto {
  description: string;

  organizationId: string;

  typeId: string;

  // ستأتي كـ string من FormData
  // location?: string;
  location?: {
    lat?: number;
    lng?: number;
    label?: string;
  };
}

// export class CreateComplaintDto {
//   @IsString()
//     @IsNotEmpty({ message: 'Description is required' })
//     @MinLength(1, { message: 'Description cannot be empty' })
//   description: string;

//   @IsObject()
//   @IsOptional()
//   location?: {
//     lat?: number;
//     lng?: number;
//     label?: string;
//   };

//   @IsUUID('4', { message: 'organizationId must be a valid UUID' })
//   @IsNotEmpty()
//   organizationId: string;

//   @IsUUID('4', { message: 'typeId must be a valid UUID' })
//   @IsNotEmpty()
//   typeId: string;
// }
