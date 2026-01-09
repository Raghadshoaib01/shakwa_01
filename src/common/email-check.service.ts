import { Injectable } from '@nestjs/common';
const Verifier = require('email-verifier');

@Injectable()
export class EmailCheckService {
  private verifier;

  constructor() {
    this.verifier = new Verifier("YOUR_KICKBOX_API_KEY", {
      timeout: 5000,
    });
  }

  async verifyEmail(email: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.verifier.verify(email, (err, data) => {
        if (err) {
          console.log("Error:", err);
          resolve(false);
        }

        if (data?.result === "deliverable") {
          resolve(true);
        } else {
          resolve(false);
        }
      });
    });
  }
}
