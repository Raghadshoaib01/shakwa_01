import { SetMetadata } from "@nestjs/common";

export const TRACK_COMPLAINT_ACTION = 'TRACK_COMPLAINT_ACTION';

export const TrackComplaintAction = (action: string) =>
  SetMetadata(TRACK_COMPLAINT_ACTION, action);
