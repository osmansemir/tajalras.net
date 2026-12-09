export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          description: string | null
          id: number
          is_own_brand: boolean
          logo_url: string | null
          name: string
          slug: string
          tagline: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: number
          is_own_brand?: boolean
          logo_url?: string | null
          name: string
          slug: string
          tagline?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: number
          is_own_brand?: boolean
          logo_url?: string | null
          name?: string
          slug?: string
          tagline?: string | null
        }
        Relationships: []
      }
      collections: {
        Row: {
          brand_id: number
          created_at: string
          id: number
          kind: string | null
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          brand_id: number
          created_at?: string
          id?: number
          kind?: string | null
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          brand_id?: number
          created_at?: string
          id?: number
          kind?: string | null
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "collections_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      perfume_details: {
        Row: {
          accent_color: string | null
          base_notes: string[]
          box_color: string | null
          code: string | null
          concentration: string
          gender: Database["public"]["Enums"]["perfume_gender"]
          heart_notes: string[]
          product_id: number
          scent_family: string | null
          top_notes: string[]
        }
        Insert: {
          accent_color?: string | null
          base_notes?: string[]
          box_color?: string | null
          code?: string | null
          concentration?: string
          gender: Database["public"]["Enums"]["perfume_gender"]
          heart_notes?: string[]
          product_id: number
          scent_family?: string | null
          top_notes?: string[]
        }
        Update: {
          accent_color?: string | null
          base_notes?: string[]
          box_color?: string | null
          code?: string | null
          concentration?: string
          gender?: Database["public"]["Enums"]["perfume_gender"]
          heart_notes?: string[]
          product_id?: number
          scent_family?: string | null
          top_notes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "perfume_details_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      perfume_inspirations: {
        Row: {
          is_public: boolean
          original_brand: string
          original_concentration: string | null
          original_name: string
          product_id: number
        }
        Insert: {
          is_public?: boolean
          original_brand: string
          original_concentration?: string | null
          original_name: string
          product_id: number
        }
        Update: {
          is_public?: boolean
          original_brand?: string
          original_concentration?: string | null
          original_name?: string
          product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "perfume_inspirations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt: string | null
          id: number
          product_id: number
          sort_order: number
          src: string
        }
        Insert: {
          alt?: string | null
          id?: number
          product_id: number
          sort_order?: number
          src: string
        }
        Update: {
          alt?: string | null
          id?: number
          product_id?: number
          sort_order?: number
          src?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_models: {
        Row: {
          attrs: NonNullable<Json>
          code: string
          id: number
          product_id: number
          sort_order: number
          version: string | null
        }
        Insert: {
          attrs?: NonNullable<Json>
          code: string
          id?: number
          product_id: number
          sort_order?: number
          version?: string | null
        }
        Update: {
          attrs?: NonNullable<Json>
          code?: string
          id?: number
          product_id?: number
          sort_order?: number
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_models_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_specs: {
        Row: {
          id: number
          label: string
          product_id: number
          sort_order: number
          value: string
        }
        Insert: {
          id?: number
          label: string
          product_id: number
          sort_order?: number
          value: string
        }
        Update: {
          id?: number
          label?: string
          product_id?: number
          sort_order?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_specs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          barcode: string | null
          id: number
          is_default: boolean
          product_id: number
          size_ml: number
          sku: string | null
        }
        Insert: {
          barcode?: string | null
          id?: number
          is_default?: boolean
          product_id: number
          size_ml: number
          sku?: string | null
        }
        Update: {
          barcode?: string | null
          id?: number
          is_default?: boolean
          product_id?: number
          size_ml?: number
          sku?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: number | null
          category: string
          collection_id: number | null
          created_at: string
          desc: string
          featured: boolean | null
          features: string[]
          id: number
          img: string
          name: string
          short_desc: string | null
          subCategory: string
          tsv: unknown
        }
        Insert: {
          brand_id?: number | null
          category: string
          collection_id?: number | null
          created_at?: string
          desc: string
          featured?: boolean | null
          features?: string[]
          id?: number
          img: string
          name: string
          short_desc?: string | null
          subCategory: string
          tsv?: unknown
        }
        Update: {
          brand_id?: number | null
          category?: string
          collection_id?: number | null
          created_at?: string
          desc?: string
          featured?: boolean | null
          features?: string[]
          id?: number
          img?: string
          name?: string
          short_desc?: string | null
          subCategory?: string
          tsv?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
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
      perfume_gender: "men" | "women" | "unisex"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      perfume_gender: ["men", "women", "unisex"],
    },
  },
} as const
