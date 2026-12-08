from flask import Flask, request
from flask_mail import Mail, Message
from flask_sqlalchemy import SQLAlchemy
import secrets
import hashlib
from datetime import datetime, timedelta

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///users.db'
app.config['SECRET_KEY'] = 'secret'

app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'your_email@gmail.com'
app.config['MAIL_PASSWORD'] = 'your_app_password'

db = SQLAlchemy(app)
mail = Mail(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(200))
    token_hash = db.Column(db.String(64))
    expiry = db.Column(db.DateTime)

# Request password reset
@app.route('/forgot-password', methods=['POST'])
def forgot_password():
    email = request.form['email']
    user = User.query.filter_by(email=email).first()

    if not user:
        return "If the account exists, a reset email will be sent."

    token = secrets.token_urlsafe(32)

    user.token_hash = hashlib.sha256(token.encode()).hexdigest()
    user.expiry = datetime.utcnow() + timedelta(minutes=15)

    db.session.commit()

    msg = Message(
        'Password Reset',
        sender=app.config['MAIL_USERNAME'],
        recipients=[email]
    )

    msg.body = f"Reset your password using this token: {token}"
    mail.send(msg)

    return "Reset email sent!"

# Reset password
@app.route('/reset-password', methods=['POST'])
def reset_password():
    token = request.form['token']
    new_password = request.form['password']

    token_hash = hashlib.sha256(token.encode()).hexdigest()

    user = User.query.filter_by(token_hash=token_hash).first()

    if not user or user.expiry < datetime.utcnow():
        return "Invalid or expired token!"

    user.password = hashlib.sha256(new_password.encode()).hexdigest()
    user.token_hash = None
    user.expiry = None

    db.session.commit()

    return "Password reset successful!"

if __name__ == '__main__':
    with app.app_context():
        db.create_all()

    app.run(debug=True)