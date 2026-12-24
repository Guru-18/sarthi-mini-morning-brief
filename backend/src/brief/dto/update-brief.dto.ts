import { PartialType } from '@nestjs/mapped-types';
import { CreateBriefDto } from './create-brief.dto.js';

export class UpdateBriefDto extends PartialType(CreateBriefDto) {}
