import sqlite3
import os
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'smart_waste.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS classifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            category TEXT NOT NULL,
            confidence REAL NOT NULL,
            probabilities TEXT NOT NULL,
            recommendation TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            processing_time_ms REAL,
            model_status TEXT DEFAULT 'trained model'
        )
    ''')
    conn.commit()
    conn.close()

def insert_classification(filename, category, confidence, probabilities, recommendation, processing_time_ms=0.0, model_status='trained model'):
    conn = get_db_connection()
    cursor = conn.cursor()
    now_iso = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    prob_json = json.dumps(probabilities)
    cursor.execute('''
        INSERT INTO classifications (filename, category, confidence, probabilities, recommendation, timestamp, processing_time_ms, model_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (filename, category, round(confidence, 2), prob_json, recommendation, now_iso, round(processing_time_ms, 2), model_status))
    new_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return new_id

def get_all_classifications(category=None, search=None, limit=100, sort_order='desc'):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = 'SELECT * FROM classifications WHERE 1=1'
    params = []
    
    if category and category.lower() != 'all':
        query += ' AND LOWER(category) = LOWER(?)'
        params.append(category)
        
    if search:
        query += ' AND (filename LIKE ? OR category LIKE ?)'
        params.append(f'%{search}%')
        params.append(f'%{search}%')
        
    order = 'DESC' if sort_order.lower() == 'desc' else 'ASC'
    query += f' ORDER BY id {order} LIMIT ?'
    params.append(limit)
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for r in rows:
        results.append({
            'id': r['id'],
            'filename': r['filename'],
            'category': r['category'],
            'confidence': r['confidence'],
            'probabilities': json.loads(r['probabilities']) if r['probabilities'] else {},
            'recommendation': r['recommendation'],
            'timestamp': r['timestamp'],
            'processing_time_ms': r['processing_time_ms'],
            'model_status': r['model_status']
        })
    return results

def get_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT COUNT(*) as total FROM classifications')
    total = cursor.fetchone()['total']
    
    categories = ['Plastic', 'Paper', 'Glass', 'Metal', 'Organic']
    cat_counts = {c: 0 for c in categories}
    
    cursor.execute('SELECT category, COUNT(*) as count FROM classifications GROUP BY category')
    for row in cursor.fetchall():
        if row['category'] in cat_counts:
            cat_counts[row['category']] = row['count']
        else:
            cat_counts[row['category']] = row['count']
            
    cursor.execute('''
        SELECT date(timestamp) as date_val, COUNT(*) as count 
        FROM classifications 
        GROUP BY date(timestamp) 
        ORDER BY date(timestamp) DESC 
        LIMIT 7
    ''')
    daily_rows = cursor.fetchall()
    daily_activity = [{'date': r['date_val'], 'count': r['count']} for r in reversed(daily_rows)]
    
    cursor.execute('SELECT AVG(confidence) as avg_conf, AVG(processing_time_ms) as avg_time FROM classifications')
    avg_row = cursor.fetchone()
    avg_conf = round(avg_row['avg_conf'] or 0.0, 1)
    avg_time = round(avg_row['avg_time'] or 0.0, 1)

    conn.close()
    
    return {
        'total_classified': total,
        'category_counts': cat_counts,
        'daily_activity': daily_activity,
        'average_confidence': avg_conf,
        'average_processing_time_ms': avg_time
    }

def clear_history():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM classifications')
    conn.commit()
    conn.close()
    return True

init_db()
