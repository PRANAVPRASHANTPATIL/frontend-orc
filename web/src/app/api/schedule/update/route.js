import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { scheduleId, scheduledTime } = await request.json();

    if (!scheduleId || !scheduledTime) {
      return Response.json({ error: "Schedule ID and scheduled time are required" }, { status: 400 });
    }

    // Verify the schedule belongs to the user
    const scheduleCheck = await sql`
      SELECT ms.id 
      FROM medication_schedules ms
      JOIN medications m ON ms.medication_id = m.id
      JOIN prescriptions p ON m.prescription_id = p.id
      WHERE ms.id = ${scheduleId} AND p.user_id = ${userId}
    `;

    if (scheduleCheck.length === 0) {
      return Response.json({ error: "Schedule not found or unauthorized" }, { status: 404 });
    }

    // Update the schedule time
    const result = await sql`
      UPDATE medication_schedules 
      SET scheduled_time = ${scheduledTime}
      WHERE id = ${scheduleId}
      RETURNING id, scheduled_time
    `;

    if (result.length === 0) {
      return Response.json({ error: "Failed to update schedule" }, { status: 500 });
    }

    return Response.json({
      success: true,
      schedule: result[0],
      message: "Schedule updated successfully"
    });

  } catch (error) {
    console.error('Error updating schedule:', error);
    return Response.json({ 
      error: error.message || "Failed to update schedule" 
    }, { status: 500 });
  }
}