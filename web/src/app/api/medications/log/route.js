import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { medicationId, logId, status, takenAt } = await request.json();

    if (!medicationId || !status) {
      return Response.json({ error: "Medication ID and status are required" }, { status: 400 });
    }

    // Verify the medication belongs to the user
    const medicationCheck = await sql`
      SELECT m.id 
      FROM medications m
      JOIN prescriptions p ON m.prescription_id = p.id
      WHERE m.id = ${medicationId} AND p.user_id = ${userId}
    `;

    if (medicationCheck.length === 0) {
      return Response.json({ error: "Medication not found or unauthorized" }, { status: 404 });
    }

    let result;

    if (logId) {
      // Update existing log
      result = await sql`
        UPDATE medication_logs 
        SET status = ${status}, 
            taken_at = ${takenAt || null},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${logId} 
          AND medication_id = ${medicationId}
        RETURNING id, status, taken_at
      `;
    } else {
      // Create new log entry for today
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toTimeString().split(' ')[0];
      const scheduledDateTime = new Date(`${today}T${currentTime}`);

      result = await sql`
        INSERT INTO medication_logs (medication_id, scheduled_time, status, taken_at)
        VALUES (${medicationId}, ${scheduledDateTime.toISOString()}, ${status}, ${takenAt || null})
        RETURNING id, status, taken_at
      `;
    }

    if (result.length === 0) {
      return Response.json({ error: "Failed to update medication log" }, { status: 500 });
    }

    return Response.json({
      success: true,
      log: result[0],
      message: `Medication marked as ${status}`
    });

  } catch (error) {
    console.error('Error updating medication log:', error);
    return Response.json({ 
      error: error.message || "Failed to update medication log" 
    }, { status: 500 });
  }
}