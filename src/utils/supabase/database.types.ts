export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      allergies: {
        Row: {
          allergen: string
          created_at: string | null
          id: string
          is_active: boolean | null
          patient_id: string | null
          reaction: string | null
          severity: string | null
          verified_by: string | null
          verified_date: string | null
        }
        Insert: {
          allergen: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          patient_id?: string | null
          reaction?: string | null
          severity?: string | null
          verified_by?: string | null
          verified_date?: string | null
        }
        Update: {
          allergen?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          patient_id?: string | null
          reaction?: string | null
          severity?: string | null
          verified_by?: string | null
          verified_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "allergies_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allergies_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      appointments: {
        Row: {
          appointment_date: string
          appointment_type: string
          copay_amount: number | null
          created_at: string | null
          created_by: string | null
          duration_minutes: number | null
          end_time: string
          id: string
          insurance_verified: boolean | null
          location: string | null
          notes: string | null
          patient_id: string | null
          provider_id: string | null
          reason: string | null
          reminder_sent: boolean | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"] | null
          updated_at: string | null
        }
        Insert: {
          appointment_date: string
          appointment_type: string
          copay_amount?: number | null
          created_at?: string | null
          created_by?: string | null
          duration_minutes?: number | null
          end_time: string
          id?: string
          insurance_verified?: boolean | null
          location?: string | null
          notes?: string | null
          patient_id?: string | null
          provider_id?: string | null
          reason?: string | null
          reminder_sent?: boolean | null
          start_time: string
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string | null
        }
        Update: {
          appointment_date?: string
          appointment_type?: string
          copay_amount?: number | null
          created_at?: string | null
          created_by?: string | null
          duration_minutes?: number | null
          end_time?: string
          id?: string
          insurance_verified?: boolean | null
          location?: string | null
          notes?: string | null
          patient_id?: string | null
          provider_id?: string | null
          reason?: string | null
          reminder_sent?: boolean | null
          start_time?: string
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown | null
          new_values: Json | null
          old_values: Json | null
          record_id: string | null
          table_name: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      conditions: {
        Row: {
          condition_name: string
          created_at: string | null
          diagnosed_by: string | null
          diagnosis_date: string | null
          icd_10_code: string | null
          id: string
          notes: string | null
          patient_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          condition_name: string
          created_at?: string | null
          diagnosed_by?: string | null
          diagnosis_date?: string | null
          icd_10_code?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          condition_name?: string
          created_at?: string | null
          diagnosed_by?: string | null
          diagnosis_date?: string | null
          icd_10_code?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conditions_diagnosed_by_fkey"
            columns: ["diagnosed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conditions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      emergency_contacts: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          is_primary: boolean | null
          name: string
          patient_id: string | null
          phone: string
          relationship: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name: string
          patient_id?: string | null
          phone: string
          relationship?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name?: string
          patient_id?: string | null
          phone?: string
          relationship?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_contacts_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      hospitals: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          license_number: string | null
          name: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          license_number?: string | null
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          license_number?: string | null
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      insurance_info: {
        Row: {
          copay_amount: number | null
          created_at: string | null
          deductible_amount: number | null
          group_number: string | null
          id: string
          is_active: boolean | null
          patient_id: string | null
          policy_number: string
          provider: string
          subscriber_name: string | null
          subscriber_relationship: string | null
          updated_at: string | null
        }
        Insert: {
          copay_amount?: number | null
          created_at?: string | null
          deductible_amount?: number | null
          group_number?: string | null
          id?: string
          is_active?: boolean | null
          patient_id?: string | null
          policy_number: string
          provider: string
          subscriber_name?: string | null
          subscriber_relationship?: string | null
          updated_at?: string | null
        }
        Update: {
          copay_amount?: number | null
          created_at?: string | null
          deductible_amount?: number | null
          group_number?: string | null
          id?: string
          is_active?: boolean | null
          patient_id?: string | null
          policy_number?: string
          provider?: string
          subscriber_name?: string | null
          subscriber_relationship?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_info_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      invoice_items: {
        Row: {
          category: string | null
          created_at: string | null
          description: string
          id: string
          invoice_id: string | null
          quantity: number | null
          service_code: string | null
          total_price: number
          unit_price: number
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description: string
          id?: string
          invoice_id?: string | null
          quantity?: number | null
          service_code?: string | null
          total_price: number
          unit_price: number
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string | null
          quantity?: number | null
          service_code?: string | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          }
        ]
      }
      invoices: {
        Row: {
          balance_amount: number
          created_at: string | null
          created_by: string | null
          due_date: string
          id: string
          insurance_claim_number: string | null
          invoice_number: string
          notes: string | null
          paid_amount: number
          patient_id: string | null
          payment_method: string | null
          service_date: string
          status: Database["public"]["Enums"]["invoice_status"] | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          balance_amount?: number
          created_at?: string | null
          created_by?: string | null
          due_date: string
          id?: string
          insurance_claim_number?: string | null
          invoice_number: string
          notes?: string | null
          paid_amount?: number
          patient_id?: string | null
          payment_method?: string | null
          service_date: string
          status?: Database["public"]["Enums"]["invoice_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Update: {
          balance_amount?: number
          created_at?: string | null
          created_by?: string | null
          due_date?: string
          id?: string
          insurance_claim_number?: string | null
          invoice_number?: string
          notes?: string | null
          paid_amount?: number
          patient_id?: string | null
          payment_method?: string | null
          service_date?: string
          status?: Database["public"]["Enums"]["invoice_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      lab_orders: {
        Row: {
          collected_by: string | null
          collection_date: string | null
          completed_date: string | null
          created_at: string | null
          id: string
          notes: string | null
          order_number: string
          ordered_by: string | null
          patient_id: string | null
          priority: Database["public"]["Enums"]["lab_priority"] | null
          processing_started: string | null
          status: Database["public"]["Enums"]["lab_order_status"] | null
          updated_at: string | null
        }
        Insert: {
          collected_by?: string | null
          collection_date?: string | null
          completed_date?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          order_number: string
          ordered_by?: string | null
          patient_id?: string | null
          priority?: Database["public"]["Enums"]["lab_priority"] | null
          processing_started?: string | null
          status?: Database["public"]["Enums"]["lab_order_status"] | null
          updated_at?: string | null
        }
        Update: {
          collected_by?: string | null
          collection_date?: string | null
          completed_date?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          ordered_by?: string | null
          patient_id?: string | null
          priority?: Database["public"]["Enums"]["lab_priority"] | null
          processing_started?: string | null
          status?: Database["public"]["Enums"]["lab_order_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_orders_collected_by_fkey"
            columns: ["collected_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      lab_tests: {
        Row: {
          abnormal_flag: string | null
          category: string | null
          completed_at: string | null
          created_at: string | null
          id: string
          lab_order_id: string | null
          notes: string | null
          reference_range: string | null
          result_unit: string | null
          result_value: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          technician_id: string | null
          test_code: string
          test_name: string
        }
        Insert: {
          abnormal_flag?: string | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          lab_order_id?: string | null
          notes?: string | null
          reference_range?: string | null
          result_unit?: string | null
          result_value?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          technician_id?: string | null
          test_code: string
          test_name: string
        }
        Update: {
          abnormal_flag?: string | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          lab_order_id?: string | null
          notes?: string | null
          reference_range?: string | null
          result_unit?: string | null
          result_value?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          technician_id?: string | null
          test_code?: string
          test_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_tests_lab_order_id_fkey"
            columns: ["lab_order_id"]
            isOneToOne: false
            referencedRelation: "lab_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      medications: {
        Row: {
          created_at: string | null
          dosage: string | null
          end_date: string | null
          frequency: string | null
          id: string
          medication_name: string
          notes: string | null
          patient_id: string | null
          prescribed_by: string | null
          route: string | null
          start_date: string | null
          status: string | null
          strength: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          dosage?: string | null
          end_date?: string | null
          frequency?: string | null
          id?: string
          medication_name: string
          notes?: string | null
          patient_id?: string | null
          prescribed_by?: string | null
          route?: string | null
          start_date?: string | null
          status?: string | null
          strength?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          dosage?: string | null
          end_date?: string | null
          frequency?: string | null
          id?: string
          medication_name?: string
          notes?: string | null
          patient_id?: string | null
          prescribed_by?: string | null
          route?: string | null
          start_date?: string | null
          status?: string | null
          strength?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medications_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medications_prescribed_by_fkey"
            columns: ["prescribed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      patients: {
        Row: {
          address: string | null
          avatar_url: string | null
          created_at: string | null
          created_by: string | null
          date_of_birth: string
          email: string | null
          first_name: string
          gender: string | null
          hospital_id: string | null
          id: string
          last_name: string
          mrn: string
          phone: string | null
          status: Database["public"]["Enums"]["patient_status"] | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          date_of_birth: string
          email?: string | null
          first_name: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          last_name: string
          mrn: string
          phone?: string | null
          status?: Database["public"]["Enums"]["patient_status"] | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          date_of_birth?: string
          email?: string | null
          first_name?: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          last_name?: string
          mrn?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["patient_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patients_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          }
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          invoice_id: string | null
          notes: string | null
          payment_date: string | null
          payment_method: string
          processed_by: string | null
          reference_number: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          payment_date?: string | null
          payment_method: string
          processed_by?: string | null
          reference_number?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          payment_date?: string | null
          payment_method?: string
          processed_by?: string | null
          reference_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      prescriptions: {
        Row: {
          contraindications: string[] | null
          created_at: string | null
          dosage: string | null
          drug_interactions: string[] | null
          duration: string | null
          frequency: string | null
          id: string
          medication_name: string
          patient_id: string | null
          patient_instructions: string | null
          pharmacy_instructions: string | null
          prescribed_by: string | null
          prescribed_date: string | null
          quantity: number | null
          refills: number | null
          route: string | null
          status: Database["public"]["Enums"]["prescription_status"] | null
          strength: string | null
          updated_at: string | null
        }
        Insert: {
          contraindications?: string[] | null
          created_at?: string | null
          dosage?: string | null
          drug_interactions?: string[] | null
          duration?: string | null
          frequency?: string | null
          id?: string
          medication_name: string
          patient_id?: string | null
          patient_instructions?: string | null
          pharmacy_instructions?: string | null
          prescribed_by?: string | null
          prescribed_date?: string | null
          quantity?: number | null
          refills?: number | null
          route?: string | null
          status?: Database["public"]["Enums"]["prescription_status"] | null
          strength?: string | null
          updated_at?: string | null
        }
        Update: {
          contraindications?: string[] | null
          created_at?: string | null
          dosage?: string | null
          drug_interactions?: string[] | null
          duration?: string | null
          frequency?: string | null
          id?: string
          medication_name?: string
          patient_id?: string | null
          patient_instructions?: string | null
          pharmacy_instructions?: string | null
          prescribed_by?: string | null
          prescribed_date?: string | null
          quantity?: number | null
          refills?: number | null
          route?: string | null
          status?: Database["public"]["Enums"]["prescription_status"] | null
          strength?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_prescribed_by_fkey"
            columns: ["prescribed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          permissions: Json | null
          requires_approval: boolean | null
          requires_license: boolean | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id: string
          name: string
          permissions?: Json | null
          requires_approval?: boolean | null
          requires_license?: boolean | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          permissions?: Json | null
          requires_approval?: boolean | null
          requires_license?: boolean | null
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          department: string | null
          email: string
          first_name: string | null
          hospital_id: string | null
          id: string
          last_login: string | null
          last_name: string | null
          license_number: string | null
          phone: string | null
          preferences: Json | null
          role_id: string | null
          specialization: string | null
          status: Database["public"]["Enums"]["user_status"] | null
          supervisor_email: string | null
          updated_at: string | null
          years_experience: number | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email: string
          first_name?: string | null
          hospital_id?: string | null
          id: string
          last_login?: string | null
          last_name?: string | null
          license_number?: string | null
          phone?: string | null
          preferences?: Json | null
          role_id?: string | null
          specialization?: string | null
          status?: Database["public"]["Enums"]["user_status"] | null
          supervisor_email?: string | null
          updated_at?: string | null
          years_experience?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email?: string
          first_name?: string | null
          hospital_id?: string | null
          id?: string
          last_login?: string | null
          last_name?: string | null
          license_number?: string | null
          phone?: string | null
          preferences?: Json | null
          role_id?: string | null
          specialization?: string | null
          status?: Database["public"]["Enums"]["user_status"] | null
          supervisor_email?: string | null
          updated_at?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          }
        ]
      }
      vitals: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          patient_id: string | null
          recorded_at: string | null
          recorded_by: string | null
          reference_range: string | null
          status: Database["public"]["Enums"]["vital_status"] | null
          unit: string | null
          value_numeric: number | null
          value_text: string | null
          vital_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference_range?: string | null
          status?: Database["public"]["Enums"]["vital_status"] | null
          unit?: string | null
          value_numeric?: number | null
          value_text?: string | null
          vital_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference_range?: string | null
          status?: Database["public"]["Enums"]["vital_status"] | null
          unit?: string | null
          value_numeric?: number | null
          value_text?: string | null
          vital_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "vitals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vitals_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      appointment_status: "scheduled" | "confirmed" | "checked_in" | "in_progress" | "completed" | "cancelled" | "no_show"
      invoice_status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
      lab_order_status: "pending" | "collected" | "processing" | "completed" | "resulted" | "cancelled"
      lab_priority: "routine" | "urgent" | "stat" | "critical"
      patient_status: "active" | "inactive" | "critical" | "discharged"
      prescription_status: "active" | "completed" | "cancelled" | "discontinued"
      user_status: "active" | "pending_approval" | "suspended" | "inactive"
      vital_status: "normal" | "abnormal" | "critical"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database["public"]["Tables"] & Database["public"]["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (Database["public"]["Tables"] &
      Database["public"]["Views"])
  ? (Database["public"]["Tables"] &
      Database["public"]["Views"])[PublicTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
  ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
  ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof Database["public"]["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof Database["public"]["Enums"]
  ? Database["public"]["Enums"][PublicEnumNameOrOptions]
  : never