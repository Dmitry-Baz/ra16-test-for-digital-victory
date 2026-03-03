from flask import Flask, jsonify, request, render_template
from database import get_db_connection, init_db

app = Flask(__name__)

init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/users', methods=['GET'])
def get_users():
    conn = get_db_connection()
    users = conn.execute('SELECT * FROM users').fetchall()
    conn.close()
    
    users_list = [dict(user) for user in users]
    return jsonify(users_list)

@app.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    
    if user is None:
        return jsonify({'error': 'Пользователь не найден'}), 404
    
    return jsonify(dict(user))

@app.route('/users', methods=['POST'])
def create_user():
    data = request.get_json()
    
    if not data or not data.get('name') or not data.get('email'):
        return jsonify({'error': 'Имя и email обязательны'}), 400
    
    name = data['name']
    email = data['email']
    
    conn = get_db_connection()
    try:
        cursor = conn.execute('INSERT INTO users (name, email) VALUES (?, ?)', (name, email))
        conn.commit()
        new_user_id = cursor.lastrowid
        
        new_user = conn.execute('SELECT * FROM users WHERE id = ?', (new_user_id,)).fetchone()
        return jsonify(dict(new_user)), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Пользователь с таким email уже существует'}), 400
    finally:
        conn.close()

if __name__ == '__main__':
    app.run(debug=True)


@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Ресурс не найден'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Внутренняя ошибка сервера'}), 500