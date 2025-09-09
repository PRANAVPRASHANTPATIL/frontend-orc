import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { imageUrl, doctorName, notes, medications } = await request.json();

    if (!imageUrl || !medications || medications.length === 0) {
      return Response.json({ error: "Image URL and medications are required" }, { status: 400 });
    }

    // Start transaction to create prescription and medications
    const result = await sql.transaction(async (txn) => {
      // Create prescription record
      const prescriptionResult = await txn`
        INSERT INTO prescriptions (user_id, prescription_image_url, doctor_name, notes, status)
        VALUES (${userId}, ${imageUrl}, ${doctorName || null}, ${notes || null}, 'active')
        RETURNING id
      `;

      const prescriptionId = prescriptionResult[0].id;

      // Create medication records and schedules
      const medicationIds = [];
      
      for (const medication of medications) {
        if (!medication.name || medication.name.trim() === '') {
          continue; // Skip medications without names
        }

        // Insert medication
        const medicationResult = await txn`
          INSERT INTO medications (prescription_id, medication_name, dosage, frequency, duration, instructions)
          VALUES (${prescriptionId}, ${medication.name.trim()}, ${medication.dosage || null}, ${medication.frequency || null}, ${medication.duration || null}, ${medication.instructions || null})
          RETURNING id
        `;

        const medicationId = medicationResult[0].id;
        medicationIds.push(medicationId);

        // Create basic schedule for the medication
        const schedules = parseFrequencyToSchedule(medication.frequency, medication.duration);
        
        for (const schedule of schedules) {
          await txn`
            INSERT INTO medication_schedules (medication_id, scheduled_time, days_of_week, start_date, end_date, is_active)
            VALUES (${medicationId}, ${schedule.time}, ${schedule.daysOfWeek}, ${schedule.startDate}, ${schedule.endDate}, true)
          `;
        }
      }

      // Create initial medication logs for today if there are scheduled times
      const today = new Date().toISOString().split('T')[0];
      
      for (const medicationId of medicationIds) {
        const todaysSchedules = await txn`
          SELECT scheduled_time, days_of_week
          FROM medication_schedules
          WHERE medication_id = ${medicationId}
            AND is_active = true
            AND start_date <= ${today}
            AND (end_date IS NULL OR end_date >= ${today})
            AND (days_of_week = 'daily' OR days_of_week LIKE '%' || EXTRACT(DOW FROM CURRENT_DATE)::text || '%')
        `;

        for (const schedule of todaysSchedules) {
          const scheduledDateTime = new Date(`${today}T${schedule.scheduled_time}`);
          
          await txn`
            INSERT INTO medication_logs (medication_id, scheduled_time, status)
            VALUES (${medicationId}, ${scheduledDateTime.toISOString()}, 'pending')
          `;
        }
      }

      return { prescriptionId, medicationCount: medicationIds.length };
    });

    return Response.json({
      success: true,
      prescriptionId: result.prescriptionId,
      medicationCount: result.medicationCount,
      message: "Prescription saved successfully"
    });

  } catch (error) {
    console.error('Error creating prescription:', error);
    return Response.json({ 
      error: error.message || "Failed to create prescription" 
    }, { status: 500 });
  }
}

function parseFrequencyToSchedule(frequency, duration) {
  const schedules = [];
  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  
  // Calculate end date based on duration
  let endDate = null;
  if (duration) {
    const durationMatch = duration.match(/(\d+)\s*(day|week|month)/i);
    if (durationMatch) {
      const amount = parseInt(durationMatch[1]);
      const unit = durationMatch[2].toLowerCase();
      const endDateTime = new Date(today);
      
      switch (unit) {
        case 'day':
          endDateTime.setDate(endDateTime.getDate() + amount);
          break;
        case 'week':
          endDateTime.setDate(endDateTime.getDate() + (amount * 7));
          break;
        case 'month':
          endDateTime.setMonth(endDateTime.getMonth() + amount);
          break;
      }
      
      endDate = endDateTime.toISOString().split('T')[0];
    }
  }

  if (!frequency || frequency.trim() === '') {
    // Default schedule: once daily at 9 AM
    schedules.push({
      time: '09:00:00',
      daysOfWeek: 'daily',
      startDate,
      endDate
    });
    return schedules;
  }

  const freq = frequency.toLowerCase();

  // Parse common frequency patterns
  if (freq.includes('once') && freq.includes('day') || freq.includes('daily') || freq.includes('od') || freq.includes('qd')) {
    schedules.push({
      time: '09:00:00',
      daysOfWeek: 'daily',
      startDate,
      endDate
    });
  } else if (freq.includes('twice') && freq.includes('day') || freq.includes('bid')) {
    schedules.push(
      {
        time: '08:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '20:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      }
    );
  } else if (freq.includes('thrice') || freq.includes('three times') || freq.includes('tid')) {
    schedules.push(
      {
        time: '08:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '14:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '20:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      }
    );
  } else if (freq.includes('four times') || freq.includes('qid')) {
    schedules.push(
      {
        time: '06:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '12:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '18:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '22:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      }
    );
  } else if (freq.includes('morning')) {
    schedules.push({
      time: '08:00:00',
      daysOfWeek: 'daily',
      startDate,
      endDate
    });
  } else if (freq.includes('evening')) {
    schedules.push({
      time: '18:00:00',
      daysOfWeek: 'daily',
      startDate,
      endDate
    });
  } else if (freq.includes('night') || freq.includes('bedtime')) {
    schedules.push({
      time: '22:00:00',
      daysOfWeek: 'daily',
      startDate,
      endDate
    });
  } else if (freq.includes('before meals') || freq.includes('before food')) {
    schedules.push(
      {
        time: '07:30:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '12:30:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '19:30:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      }
    );
  } else if (freq.includes('after meals') || freq.includes('after food')) {
    schedules.push(
      {
        time: '09:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '14:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      },
      {
        time: '21:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      }
    );
  } else {
    // Try to extract number of times per day
    const timesMatch = freq.match(/(\d+)\s*times?\s*(day|daily)/);
    if (timesMatch) {
      const times = parseInt(timesMatch[1]);
      const interval = Math.floor(24 / times);
      
      for (let i = 0; i < times; i++) {
        const hour = 8 + (i * interval);
        const time = `${hour.toString().padStart(2, '0')}:00:00`;
        schedules.push({
          time,
          daysOfWeek: 'daily',
          startDate,
          endDate
        });
      }
    } else {
      // Default fallback
      schedules.push({
        time: '09:00:00',
        daysOfWeek: 'daily',
        startDate,
        endDate
      });
    }
  }

  return schedules;
}