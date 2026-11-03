import psycopg2
import csv
import os
from datetime import datetime

# ⭐ Apna database credentials daalo
DB_CONFIG = {
    "host": "localhost",
    "port": "5432",
    "database": "DigiCrm_AI",
    "user": "postgres",
    "password": "DigiPass123"  
}

# Output folder
OUTPUT_DIR = f"db_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def export_table(conn, table_name):
    cursor = conn.cursor()
    try:
        cursor.execute(f"SELECT * FROM {table_name}")
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        
        filepath = os.path.join(OUTPUT_DIR, f"{table_name}.csv")
        with open(filepath, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(columns)
            writer.writerows(rows)
        
        print(f"✅ Exported {table_name}: {len(rows)} rows")
        return len(rows)
    except Exception as e:
        print(f"❌ Failed {table_name}: {e}")
        return 0
    finally:
        cursor.close()

def main():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Saare tables ki list
        cursor.execute("""
            SELECT tablename FROM pg_tables 
            WHERE schemaname = 'public'
            ORDER BY tablename
        """)
        tables = [row[0] for row in cursor.fetchall()]
        cursor.close()
        
        print(f"📊 Total tables: {len(tables)}")
        print(f"📁 Output folder: {OUTPUT_DIR}\n")
        
        total_rows = 0
        for table in tables:
            rows = export_table(conn, table)
            total_rows += rows
        
        conn.close()
        
        print(f"\n✅ DONE! Total {total_rows} rows exported.")
        print(f"📁 Folder: {OUTPUT_DIR}")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    main()