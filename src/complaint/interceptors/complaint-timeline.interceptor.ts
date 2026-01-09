import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { ComplaintTimelineService } from "../timeline/complaint-timeline.service";
import { Reflector } from "@nestjs/core";
import { TRACK_COMPLAINT_ACTION } from "../decorators/track-complaint-action.decorator";
import { tap } from "rxjs/operators";

@Injectable()
export class ComplaintTimelineInterceptor implements NestInterceptor {
  constructor(
    private timelineService: ComplaintTimelineService,
    private reflector: Reflector,
  ) {}
intercept(context: ExecutionContext, next: CallHandler) {
  const action = this.reflector.get<string>(
    TRACK_COMPLAINT_ACTION,
    context.getHandler(),
  );

  // If no action is defined, skip timeline tracking
  if (!action) {
    return next.handle();
  }

  const req = context.switchToHttp().getRequest();

  return next.handle().pipe(
    tap(async (result) => {
      if (!result) {
        console.warn('[Timeline] Skipping - result is undefined');
        return;
      }

      if (!result.complaint) {
        console.warn(`[Timeline] Skipping action "${action}" - result.complaint is missing`);
        return;
      }

      try {
        await this.timelineService.log({
          complaint: result.complaint,
          action,
          user: req.user,
          message: result.message
        });
      } catch (error) {
        console.error('[Timeline] Failed to log action:', error.message);
      }
    }),
  );
}
}

