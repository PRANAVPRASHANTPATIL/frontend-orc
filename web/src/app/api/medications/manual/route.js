import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { 
      name, 
      dosage, 
      frequency, 
      instructions, 
      times, 
      startDate, 
      endDate, 
      daysOfWeek 
    } = await request.json();

    if (!name || !times || times.length === 0) {
      return Response.json({ 
        error: "Medication name and at least one schedule time are required" 
      }, { status: 400 });
    }

    // Start transaction to create prescription, medication, and schedules
    const result = await sql.transaction(async (txn) => {
      // Create a manual prescription entry
      const [prescription] = await txn`
        INSERT INTO prescriptions (user_id, prescription_image_url, doctor_name, status, notes)
        VALUES (${userId}, 'manual', 'Manual Entry', 'active', 'Manually added medication')
        RETURNING id
      `;

      // Create the medication entry
      const [medication] = await txn`
        INSERT INTO medications (
          prescription_id, 
          medication_name, 
          dosage, 
          frequency, 
          instructions
        )
        VALUES (
          ${prescription.id}, 
          ${name}, 
          ${dosage || null}, 
          ${frequency || null}, 
          ${instructions || null}
        )
        RETURNING id
      `;

      // Create schedule entries for each time
      const schedules = [];
      for (const time of times) {
        if (time.trim()) {
          const [schedule] = await txn`
            INSERT INTO medication_schedules (
              medication_id,
              scheduled_time,
              days_of_week,
              start_date,
              end_date,
              is_active
            )
            VALUES (
              ${medication.id},
              ${time},
              ${daysOfWeek || 'daily'},
              ${startDate},
              ${endDate || null},
              true
            )
            RETURNING id, scheduled_time
          `;
          schedules.push(schedule);
        }
      }

      return {
        prescription: prescription,
        medication: medication,
        schedules: schedules
      };
    });

    return Response.json({
      success: true,
      message: "Manual medication added successfully",
      data: result
    });

  } catch (error) {
    console.error('Error creating manual medication:', error);
    return Response.json({ 
      error: error.message || "Failed to create manual medication" 
    }, { status: 500 });
  }
}