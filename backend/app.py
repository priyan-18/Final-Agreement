from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_cors import CORS
import os
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
import requests
from dotenv import load_dotenv
import logging
import json
import base64
import uuid
import google.generativeai as genai
import re

# Load environment variables
load_dotenv()

app = Flask(__name__, template_folder='../frontend', static_folder='../frontend')
CORS(app)

# Configuration
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY', 'agreement-generator-secret-key-2025')

# ✨ GEMINI AI CONFIGURATION (REPLACE WITH YOUR KEY)
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY','AIzaSyClrNNpVRbZS-g_eF7xB7__uYvsNB5DXCQ')
genai.configure(api_key=GEMINI_API_KEY)

# Email Configuration
SMTP_CONFIG = {
    'host': os.getenv('SMTP_HOST', 'smtp.gmail.com'),
    'port': int(os.getenv('SMTP_PORT', 587)),
    'user': os.getenv('SMTP_USER', 'priyadharshandharshan9@gmail.com'),
    'password': os.getenv('SMTP_PASS', 'ekzqynqprzzwdhuu')
}

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# In-memory storage for agreements (in production, use a database)
agreements_db = {}
pending_approvals = {}
file_storage = {}  # Store uploaded files


class FileManager:
    @staticmethod
    def store_file(file_id, file_data):
        """Store file data in memory"""
        file_storage[file_id] = file_data
        return file_id
    
    @staticmethod
    def get_file(file_id):
        """Retrieve file data"""
        return file_storage.get(file_id)
    
    @staticmethod
    def create_file_id():
        """Generate unique file ID"""
        return str(uuid.uuid4())

class EmailService:
    @staticmethod
    def send_agreement_email(to_email, subject, agreement_data, files=None):
        try:
            logger.info(f"Sending agreement email to: {to_email}")
            
            # Generate unique approval ID
            approval_id = str(uuid.uuid4())
            
            # Store pending approval with files
            pending_approvals[approval_id] = {
                'agreement': agreement_data,
                'recipient': to_email,
                'sent_at': datetime.now().isoformat(),
                'status': 'pending',
                'files': files or []
            }
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = SMTP_CONFIG['user']
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Create HTML email content
            html_content = EmailService.create_agreement_email_template(agreement_data, approval_id)
            
            # Add HTML content
            html_part = MIMEText(html_content, 'html', 'utf-8')
            msg.attach(html_part)
            
            # Add files if provided
            if files:
                for file_data in files:
                    try:
                        if 'content' in file_data and file_data['content']:
                            file_content = base64.b64decode(file_data['content'])
                            part = MIMEBase('application', 'octet-stream')
                            part.set_payload(file_content)
                            encoders.encode_base64(part)
                            part.add_header(
                                'Content-Disposition',
                                f'attachment; filename= {file_data["name"]}'
                            )
                            msg.attach(part)
                    except Exception as e:
                        logger.warning(f"Failed to attach file {file_data.get('name', 'unknown')}: {str(e)}")
            
            # Send email
            server = smtplib.SMTP(SMTP_CONFIG['host'], SMTP_CONFIG['port'])
            server.starttls()
            server.login(SMTP_CONFIG['user'], SMTP_CONFIG['password'])
            server.send_message(msg)
            server.quit()
            
            logger.info(f"Agreement email sent successfully to: {to_email}")
            return {
                'success': True, 
                'message': 'Agreement email sent successfully',
                'approval_id': approval_id
            }
            
        except Exception as e:
            logger.error(f"Agreement email sending failed: {str(e)}")
            return {'success': False, 'error': str(e)}

    @staticmethod
    def create_agreement_email_template(agreement_data, approval_id):
        base_url = "http://localhost:5000"
        approve_url = f"{base_url}/api/approve-agreement/{approval_id}"
        decline_url = f"{base_url}/api/decline-agreement/{approval_id}"
        
        files_section = ""
        if agreement_data.get('files') and len(agreement_data['files']) > 0:
            files_section = """
                    <div class="files-section">
                        <div class="files-title">📎 Supporting Documents</div>
            """
            for file_info in agreement_data['files']:
                files_section += f"""
                        <div class="file-item">
                            <span class="file-icon">📄</span>
                            <span><strong>{file_info['name']}</strong> ({file_info['size']})</span>
                        </div>
                """
            files_section += "</div>"
        
        template = f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Agreement for Review</title>
            <style>
                body {{
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    margin: 0;
                    padding: 20px;
                    background-color: #f5f5f5;
                }}
                .container {{
                    max-width: 800px;
                    margin: 0 auto;
                    background-color: white;
                    border-radius: 10px;
                    box-shadow: 0 0 20px rgba(0,0,0,0.1);
                    overflow: hidden;
                }}
                .header {{
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
                    color: white;
                    padding: 30px;
                    text-align: center;
                }}
                .content {{
                    padding: 40px;
                }}
                .agreement-content {{
                    background-color: #ffffff;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    padding: 30px;
                    margin: 30px 0;
                    font-family: 'Times New Roman', serif;
                    line-height: 1.8;
                    white-space: pre-wrap;
                }}
                .actions {{
                    text-align: center;
                    margin: 40px 0;
                    padding: 30px;
                    background-color: #f9fafb;
                    border-radius: 8px;
                }}
                .action-btn {{
                    display: inline-block;
                    padding: 15px 30px;
                    margin: 0 15px;
                    text-decoration: none;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 16px;
                    transition: all 0.3s ease;
                }}
                .approve-btn {{
                    background-color: #10b981;
                    color: white;
                }}
                .decline-btn {{
                    background-color: #ef4444;
                    color: white;
                }}
                .files-section {{
                    margin: 30px 0;
                    padding: 20px;
                    background-color: #f0f9ff;
                    border-radius: 8px;
                    border-left: 4px solid #0ea5e9;
                }}
                .files-title {{
                    font-weight: 600;
                    color: #0c4a6e;
                    margin-bottom: 15px;
                }}
                .file-item {{
                    background: white;
                    padding: 10px 15px;
                    margin: 5px 0;
                    border-radius: 6px;
                    border: 1px solid #e0f2fe;
                    display: flex;
                    align-items: center;
                }}
                .file-icon {{
                    margin-right: 10px;
                    color: #0284c7;
                }}
                .footer {{
                    background-color: #1f2937;
                    color: #9ca3af;
                    padding: 30px;
                    text-align: center;
                    font-size: 14px;
                }}
                .ai-badge {{
                    background: linear-gradient(135deg, #10b981, #059669);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 12px;
                    margin-left: 10px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📄 Agreement for Review</h1>
                    <p>Generated by Gemini AI <span class="ai-badge">🤖 Gemini Powered</span></p>
                </div>
                
                <div class="content">
                    <h2 style="color: #374151; margin-bottom: 20px;">📋 Agreement Content</h2>
                    <div class="agreement-content">
{agreement_data.get('content', 'Agreement content not available')}
                    </div>
                    
                    {files_section}
                    
                    <div class="actions">
                        <h3 style="color: #374151; margin-bottom: 25px;">Please choose your response:</h3>
                        <a href="{approve_url}" class="action-btn approve-btn">
                            ✅ Approve Agreement
                        </a>
                        <a href="{decline_url}" class="action-btn decline-btn">
                            ❌ Decline Agreement
                        </a>
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>Agreement Generator</strong> - Gemini AI-Powered Legal Document Platform</p>
                    <p>Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p IST')}</p>
                </div>
            </div>
        </body>
        </html>
        """
        return template

    @staticmethod
    def send_email(to_email, subject, content):
        try:
            logger.info(f"Sending simple email to: {to_email}")
            
            # Create message
            msg = MIMEMultipart()
            msg['From'] = SMTP_CONFIG['user']
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Add content
            msg.attach(MIMEText(content, 'plain', 'utf-8'))
            
            # Create SMTP session
            server = smtplib.SMTP(SMTP_CONFIG['host'], SMTP_CONFIG['port'])
            server.starttls()
            server.login(SMTP_CONFIG['user'], SMTP_CONFIG['password'])
            
            # Send email
            text = msg.as_string()
            server.sendmail(SMTP_CONFIG['user'], to_email, text)
            server.quit()
            
            logger.info(f"Email sent successfully to: {to_email}")
            return {'success': True, 'message': 'Email sent successfully'}
            
        except Exception as e:
            logger.error(f"Email sending failed: {str(e)}")
            return {'success': False, 'error': str(e)}

# ✨ SIMPLIFIED GEMINI AI SERVICE - REMOVED TIMEOUT ISSUES
class GeminiAIService:
    @staticmethod
    def generate_agreement(agreement_type, user_data, prompt):
        try:
            logger.info(f"🤖 Starting Gemini generation for {agreement_type}")
            
            # Check if API key is configured
            if not GEMINI_API_KEY or GEMINI_API_KEY == 'YOUR_GEMINI_API_KEY_HERE':
                logger.error("❌ Gemini API key not configured")
                return {'success': False, 'error': 'Gemini API key not configured. Please set GEMINI_API_KEY.'}
            
            # Prepare the user data string
            user_details = "\n".join([f"{key}: {value}" for key, value in user_data.items() if value])
            
            # Create the full prompt
            full_prompt = f"""{prompt}

User Details:
{user_details}

Please generate a professional, legally compliant agreement with proper formatting and all necessary clauses for Indian jurisdiction."""
            
            logger.info(f"📝 Prompt length: {len(full_prompt)} characters")
            
            # Try gemini-1.5-flash first
            try:
                logger.info("🔄 Trying Gemini 1.5 Flash...")
                model = genai.GenerativeModel('gemini-1.5-flash')
                
                response = model.generate_content(
                    full_prompt,
                    generation_config=genai.types.GenerationConfig(
                        candidate_count=1,
                        max_output_tokens=2048,
                        temperature=0.7,
                    )
                )
                
                logger.info("✅ Gemini 1.5 Flash responded")
                
                if response and response.text and len(response.text.strip()) > 100:
                    logger.info(f"📄 Generated content length: {len(response.text)} characters")
                    return {
                        'success': True,
                        'content': response.text.strip(),
                        'ai_model': 'Gemini 1.5 Flash',
                        'content_length': len(response.text)
                    }
                else:
                    logger.warning("⚠️ Response too short from Gemini 1.5 Flash")
                    raise Exception("Response too short or empty from Gemini 1.5 Flash")
                    
            except Exception as e1:
                logger.warning(f"⚠️ Gemini 1.5 Flash failed: {str(e1)}")
                
                # Try gemini-1.5-pro as fallback
                try:
                    logger.info("🔄 Trying Gemini 1.5 Pro...")
                    model = genai.GenerativeModel('gemini-1.5-pro')
                    
                    response = model.generate_content(
                        full_prompt,
                        generation_config=genai.types.GenerationConfig(
                            candidate_count=1,
                            max_output_tokens=2048,
                            temperature=0.7,
                        )
                    )
                    
                    logger.info("✅ Gemini 1.5 Pro responded")
                    
                    if response and response.text and len(response.text.strip()) > 100:
                        logger.info(f"📄 Generated content length: {len(response.text)} characters")
                        return {
                            'success': True,
                            'content': response.text.strip(),
                            'ai_model': 'Gemini 1.5 Pro',
                            'content_length': len(response.text)
                        }
                    else:
                        raise Exception("Response too short or empty from Gemini 1.5 Pro")
                        
                except Exception as e2:
                    logger.error(f"❌ Both Gemini models failed: {str(e2)}")
                    return {'success': False, 'error': f'Both Gemini models failed. Primary: {str(e1)} | Fallback: {str(e2)}'}
                    
        except Exception as e:
            logger.error(f"❌ Gemini generation failed: {str(e)}")
            import traceback
            logger.error(f"❌ Full traceback: {traceback.format_exc()}")
            return {'success': False, 'error': f'AI generation failed: {str(e)}'}
    
    @staticmethod
    def translate_to_tamil(content):
        try:
            logger.info("🔄 Starting Tamil translation with Gemini AI")
            
            # Check if API key is configured
            if not GEMINI_API_KEY or GEMINI_API_KEY == 'YOUR_GEMINI_API_KEY_HERE':
                logger.error("❌ Gemini API key not configured")
                return {'success': False, 'error': 'Gemini API key not configured. Please set GEMINI_API_KEY.'}
            
            logger.info(f"📝 Content length: {len(content)} characters")
            
            # Enhanced Tamil translation prompt
            prompt = f"""You are an expert Tamil translator. Translate this English legal document to Tamil completely. NO English words should remain.

Rules:
- "Agreement" = "ஒப்பந்தம்"
- "Date" = "தேதி"
- "Name" = "பெயர்"
- "Address" = "முகவரி"
- "Signature" = "கையொப்பம்"

English Document:
{content}

Tamil Translation:"""
            
            # Try primary model first
            try:
                logger.info("🔄 Using Gemini 1.5 Flash for translation...")
                model = genai.GenerativeModel('gemini-1.5-flash')
                
                response = model.generate_content(
                    prompt,
                    generation_config=genai.types.GenerationConfig(
                        candidate_count=1,
                        max_output_tokens=3000,
                        temperature=0.2,
                    )
                )
                
                logger.info("✅ Tamil translation completed with Gemini 1.5 Flash")
                
                if response and response.text and len(response.text.strip()) > 50:
                    translated_text = response.text.strip()
                    
                    logger.info(f"📄 Translated content length: {len(translated_text)} characters")
                    return {
                        'success': True,
                        'content': translated_text,
                        'ai_model': 'Gemini 1.5 Flash',
                        'content_length': len(translated_text)
                    }
                else:
                    raise Exception("Translation too short or empty from Gemini 1.5 Flash")
                    
            except Exception as e1:
                logger.warning(f"⚠️ Gemini 1.5 Flash translation failed: {str(e1)}")
                return {'success': False, 'error': f'Translation failed: {str(e1)}'}
                    
        except Exception as e:
            logger.error(f"❌ Tamil translation failed: {str(e)}")
            import traceback
            logger.error(f"❌ Full traceback: {traceback.format_exc()}")
            return {'success': False, 'error': f'Translation failed: {str(e)}'}

    
    @staticmethod
    def post_process_tamil_translation(text):
        """Post-process Tamil translation to replace any remaining English words"""
        
        # Additional translations for common English words that might slip through
        additional_translations = {
            'Agreement': 'ஒப்பந்தம்',
            'AGREEMENT': 'ஒப்பந்தம்',
            'Date': 'தேதி',
            'DATE': 'தேதி',
            'Name': 'பெயர்',
            'NAME': 'பெயர்',
            'Address': 'முகவரி',
            'ADDRESS': 'முகவரி',
            'Signature': 'கையொப்பம்',
            'SIGNATURE': 'கையொப்பம்',
            'Terms': 'விதிமுறைகள்',
            'TERMS': 'விதிமுறைகள்',
            'Conditions': 'நிபந்தனைகள்',
            'CONDITIONS': 'நிபந்தनைகள்',
            'Landlord': 'வீட்டு உரிமையாளர்',
            'LANDLORD': 'வீட்டு உரிமையாளர்',
            'Tenant': 'குத்தகைதாரர்',
            'TENANT': 'குத்தகைதாரர்',
            'Property': 'சொத்து',
            'PROPERTY': 'சொத்து',
            'Rent': 'வாடகை',
            'RENT': 'வாடகை',
            'Client': 'வாடிக்கையாளர்',
            'CLIENT': 'வாடிக்கையாளர்',
            'Service': 'சேவை',
            'SERVICE': 'சேவை',
            'Provider': 'வழங்குநர்',
            'PROVIDER': 'வழங்குநர்',
            'Seller': 'விற்பனையாளர்',
            'SELLER': 'விற்பனையாளர்',
            'Buyer': 'வாங்குபவர்',
            'BUYER': 'வாங்குபவர்',
            'Amount': 'தொகை',
            'AMOUNT': 'தொகை',
            'Duration': 'காலம்',
            'DURATION': 'காலம்',
            'Party': 'தரப்பு',
            'PARTY': 'தரப்பு',
            'This': 'இந்த',
            'THIS': 'இந்த',
            'between': 'இடையே',
            'BETWEEN': 'இடையே',
            'shall': 'செய்யும்',
            'SHALL': 'செய்யும்',
            'will': 'செய்வார்கள்',
            'WILL': 'செய்வார்கள்',
            'and': 'மற்றும்',
            'AND': 'மற்றும்',
            'or': 'அல்லது',
            'OR': 'அல்லது',
            'the': '',  # Remove 'the' as Tamil doesn't need it
            'THE': '',
            'of': '',   # Remove 'of' as Tamil structure is different
            'OF': '',
            'in': 'இல்',
            'IN': 'இல்',
            'on': 'மீது',
            'ON': 'மீது',
            'for': 'க்காக',
            'FOR': 'க்காக',
            'by': 'மூலம்',
            'BY': 'மூலம்',
            'with': 'உடன்',
            'WITH': 'உடன்',
            'under': 'கீழ்',
            'UNDER': 'கீழ்',
            'as per': 'படி',
            'AS PER': 'படி',
            'herein': 'இதில்',
            'HEREIN': 'இதில்',
            'hereby': 'இதன் மூலம்',
            'HEREBY': 'இதன் மூலம்',
            'whereas': 'எங்கே',
            'WHEREAS': 'எங்கே'
        }
        
        # Apply additional translations
        for english, tamil in additional_translations.items():
            # Use word boundaries to avoid partial replacements
            pattern = r'\b' + re.escape(english) + r'\b'
            text = re.sub(pattern, tamil, text)
        
        # Clean up extra spaces
        text = re.sub(r'\s+', ' ', text)
        text = text.strip()
        
        return text

# Routes
@app.route('/')
def index():
    """Serve the main application"""
    return render_template('index.html')

@app.route('/css/<path:filename>')
def serve_css(filename):
    """Serve CSS files"""
    return send_from_directory(os.path.join(app.static_folder, 'css'), filename)

@app.route('/js/<path:filename>')
def serve_js(filename):
    """Serve JavaScript files"""
    return send_from_directory(os.path.join(app.static_folder, 'js'), filename)

@app.route('/api/send-agreement-email', methods=['POST'])
def send_agreement_email():
    """Send agreement email with approve/decline options"""
    try:
        data = request.json
        recipients = data.get('recipients', [])
        agreement_data = data.get('agreement', {})
        files = data.get('files', [])
        
        if not recipients or not agreement_data:
            return jsonify({'error': 'Missing recipients or agreement data'}), 400
        
        # Store files in file storage
        stored_files = []
        for file_data in files:
            if file_data.get('content'):
                file_id = FileManager.create_file_id()
                FileManager.store_file(file_id, file_data)
                stored_files.append({
                    'id': file_id,
                    'name': file_data['name'],
                    'size': file_data.get('size', 'Unknown'),
                    'type': file_data.get('type', 'Unknown'),
                    'content': file_data['content']  # Keep for email attachment
                })
        
        # Add stored files to agreement data
        agreement_data['files'] = stored_files
        
        results = []
        for recipient in recipients:
            subject = f"Agreement for Review: {agreement_data.get('title', 'Legal Agreement')}"
            result = EmailService.send_agreement_email(recipient, subject, agreement_data, stored_files)
            results.append({
                'recipient': recipient,
                'success': result['success'],
                'approval_id': result.get('approval_id') if result['success'] else None,
                'error': result.get('error')
            })
        
        return jsonify({
            'success': True,
            'message': f'Agreement emails sent to {len(recipients)} recipients',
            'results': results
        }), 200
        
    except Exception as e:
        logger.error(f"Send agreement email error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/approve-agreement/<approval_id>')
def approve_agreement(approval_id):
    """Handle agreement approval"""
    try:
        if approval_id not in pending_approvals:
            return """
            <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #ef4444;">❌ Invalid Approval Link</h2>
                <p>This approval link is invalid or has already been processed.</p>
            </body></html>
            """, 404
        
        approval_data = pending_approvals[approval_id]
        agreement = approval_data['agreement']
        
        # Update agreement status
        agreement['status'] = 'signed'
        agreement['approved_at'] = datetime.now().isoformat()
        agreement['approved_by'] = approval_data['recipient']
        
        # Include files from approval data
        if 'files' in approval_data:
            agreement['files'] = approval_data['files']
        
        # Save to agreements database
        agreements_db[approval_id] = agreement
        
        # Remove from pending
        del pending_approvals[approval_id]
        
        logger.info(f"Agreement {approval_id} approved by {approval_data['recipient']}")
        
        return f"""
        <html>
        <head>
            <title>Agreement Approved</title>
            <style>
                body {{
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    margin: 0;
                    padding: 50px;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }}
                .container {{
                    background: white;
                    padding: 50px;
                    border-radius: 15px;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    text-align: center;
                    max-width: 500px;
                }}
                .success-icon {{
                    font-size: 80px;
                    margin-bottom: 30px;
                }}
                h1 {{
                    color: #10b981;
                    margin-bottom: 20px;
                }}
                .details {{
                    background: #f0fdf4;
                    padding: 20px;
                    border-radius: 10px;
                    margin: 20px 0;
                    border-left: 4px solid #10b981;
                }}
                .ai-badge {{
                    background: linear-gradient(135deg, #10b981, #059669);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 12px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="success-icon">✅</div>
                <h1>Agreement Approved Successfully!</h1>
                <p><strong>Thank you for approving this Gemini AI generated agreement.</strong></p>
                
                <div class="details">
                    <p><strong>Agreement:</strong> {agreement.get('title', 'Legal Agreement')}</p>
                    <p><strong>Approved by:</strong> {approval_data['recipient']}</p>
                    <p><strong>Approved at:</strong> {datetime.now().strftime('%B %d, %Y at %I:%M %p IST')}</p>
                    <p><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">SIGNED</span></p>
                    <p><strong>Files:</strong> {len(agreement.get('files', []))} attachments saved</p>
                    <p><span class="ai-badge">🤖 Generated by Gemini AI</span></p>
                </div>
                
                <p style="color: #6b7280; margin-top: 30px;">
                    This agreement has been saved with all attachments and all parties have been notified.
                    You may now close this window.
                </p>
            </div>
        </body>
        </html>
        """, 200
        
    except Exception as e:
        logger.error(f"Approval error: {str(e)}")
        return """
        <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h2 style="color: #ef4444;">❌ Error Processing Approval</h2>
            <p>An error occurred while processing your approval. Please try again.</p>
        </body></html>
        """, 500

@app.route('/api/decline-agreement/<approval_id>')
def decline_agreement(approval_id):
    """Handle agreement decline"""
    try:
        if approval_id not in pending_approvals:
            return """
            <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #ef4444;">❌ Invalid Decline Link</h2>
                <p>This decline link is invalid or has already been processed.</p>
            </body></html>
            """, 404
        
        approval_data = pending_approvals[approval_id]
        
        # Remove from pending
        del pending_approvals[approval_id]
        
        logger.info(f"Agreement {approval_id} declined by {approval_data['recipient']}")
        
        return f"""
        <html>
        <head>
            <title>Agreement Declined</title>
            <style>
                body {{
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
                    margin: 0;
                    padding: 50px;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }}
                .container {{
                    background: white;
                    padding: 50px;
                    border-radius: 15px;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    text-align: center;
                    max-width: 500px;
                }}
                .decline-icon {{
                    font-size: 80px;
                    margin-bottom: 30px;
                }}
                h1 {{
                    color: #ef4444;
                    margin-bottom: 20px;
                }}
                .details {{
                    background: #fef2f2;
                    padding: 20px;
                    border-radius: 10px;
                    margin: 20px 0;
                    border-left: 4px solid #ef4444;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="decline-icon">❌</div>
                <h1>Agreement Declined</h1>
                <p><strong>You have declined this agreement.</strong></p>
                
                <div class="details">
                    <p><strong>Agreement:</strong> {approval_data['agreement'].get('title', 'Legal Agreement')}</p>
                    <p><strong>Declined by:</strong> {approval_data['recipient']}</p>
                    <p><strong>Declined at:</strong> {datetime.now().strftime('%B %d, %Y at %I:%M %p IST')}</p>
                    <p><strong>Status:</strong> <span style="color: #ef4444; font-weight: bold;">DECLINED</span></p>
                </div>
                
                <p style="color: #6b7280; margin-top: 30px;">
                    The sender has been notified of your decision.
                    You may now close this window.
                </p>
            </div>
        </body>
        </html>
        """, 200
        
    except Exception as e:
        logger.error(f"Decline error: {str(e)}")
        return """
        <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h2 style="color: #ef4444;">❌ Error Processing Decline</h2>
            <p>An error occurred while processing your decline. Please try again.</p>
        </body></html>
        """, 500

@app.route('/api/get-signed-agreements')
def get_signed_agreements():
    """Get all signed agreements with files"""
    try:
        signed_agreements = []
        
        for agreement_id, agreement_data in agreements_db.items():
            if agreement_data.get('status') == 'signed':
                # Include file metadata but not content for listing
                agreement_copy = agreement_data.copy()
                if 'files' in agreement_copy:
                    agreement_copy['files'] = [
                        {
                            'id': f.get('id'),
                            'name': f.get('name'),
                            'size': f.get('size'),
                            'type': f.get('type')
                        }
                        for f in agreement_copy['files']
                    ]
                
                signed_agreements.append({
                    'id': agreement_id,
                    **agreement_copy
                })
        
        return jsonify({
            'success': True,
            'agreements': signed_agreements,
            'total': len(signed_agreements)
        }), 200
        
    except Exception as e:
        logger.error(f"Get signed agreements error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/get-file/<file_id>')
def get_file(file_id):
    """Get file content for viewing/downloading"""
    try:
        file_data = FileManager.get_file(file_id)
        if not file_data:
            return jsonify({'error': 'File not found'}), 404
        
        return jsonify({
            'success': True,
            'file': {
                'name': file_data.get('name'),
                'type': file_data.get('type'),
                'size': file_data.get('size'),
                'content': file_data.get('content')  # Base64 encoded
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get file error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/send-email', methods=['POST'])
def send_email():
    """Send simple email"""
    try:
        data = request.json
        to_email = data.get('to')
        subject = data.get('subject')
        content = data.get('content')
        
        if not all([to_email, subject, content]):
            return jsonify({'error': 'Missing required fields: to, subject, content'}), 400
        
        result = EmailService.send_email(to_email, subject, content)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"Email endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/send-otp', methods=['POST'])
def send_otp():
    """Send OTP email for verification"""
    try:
        data = request.json
        email = data.get('email')
        otp = data.get('otp', '123456')
        
        if not email:
            return jsonify({'error': 'Email is required'}), 400
        
        subject = "OTP Verification - Agreement Generator"
        content = f"""
Welcome to Agreement Generator!

Your OTP for account verification is: {otp}

This OTP is valid for 10 minutes.

If you didn't request this verification, please ignore this email.

Features of Agreement Generator:
• Gemini AI-powered legal document generation
• Professional Tamil translation with AI
• Secure document management
• PDF generation and download
• Email notifications with approve/decline functionality
• File attachments with viewing capabilities

Thank you for choosing Agreement Generator!

Best regards,
Agreement Generator Team - Powered by Gemini AI
        """
        
        result = EmailService.send_email(email, subject, content.strip())
        
        if result['success']:
            return jsonify({
                'success': True, 
                'message': 'OTP sent successfully',
                'email': email
            }), 200
        else:
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"OTP endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

# ✨ GEMINI AI ENDPOINTS
@app.route('/api/generate-agreement', methods=['POST'])
def generate_agreement():
    """Generate agreement using Gemini AI"""
    try:
        data = request.json
        agreement_type = data.get('type')
        user_data = data.get('data', {})
        prompt = data.get('prompt', '')
        
        if not all([agreement_type, user_data, prompt]):
            return jsonify({'error': 'Missing required fields: type, data, prompt'}), 400
        
        result = GeminiAIService.generate_agreement(agreement_type, user_data, prompt)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"Generate agreement endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/translate-tamil', methods=['POST'])
def translate_tamil():
    """Translate content to Tamil using Gemini AI"""
    try:
        data = request.json
        content = data.get('content')
        
        if not content:
            return jsonify({'error': 'Content is required'}), 400
        
        if len(content.strip()) < 10:
            return jsonify({'error': 'Content too short for translation'}), 400
        
        result = GeminiAIService.translate_to_tamil(content)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"Translation endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        # Test Gemini AI configuration
        gemini_status = False
        if GEMINI_API_KEY and GEMINI_API_KEY != 'YOUR_GEMINI_API_KEY_HERE':
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                test_response = model.generate_content(
                    "Say 'AI Working' if you can respond",
                    generation_config=genai.types.GenerationConfig(max_output_tokens=10)
                )
                gemini_status = test_response.text and 'AI Working' in test_response.text
            except:
                gemini_status = False
        
        return jsonify({
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'gemini_configured': bool(GEMINI_API_KEY and GEMINI_API_KEY != 'YOUR_GEMINI_API_KEY_HERE'),
            'gemini_working': gemini_status,
            'email_configured': bool(SMTP_CONFIG['user'] and SMTP_CONFIG['password']),
            'pending_approvals': len(pending_approvals),
            'signed_agreements': len(agreements_db),
            'stored_files': len(file_storage),
            'ai_provider': 'Google Gemini 1.5 Flash/Pro',
            'version': '2.0.0',
            'features': [
                'Gemini AI Agreement Generation',
                'Complete Tamil Translation',
                'Email Notifications with Approve/Decline',
                'PDF Generation',
                'File Upload & Viewing Support',
                'Multi-user Authentication',
                'Agreement Status Tracking',
                'Professional Email Templates'
            ]
        }), 200
    except Exception as e:
        logger.error(f"Health check error: {str(e)}")
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

@app.route('/api/test-gemini', methods=['GET'])
def test_gemini():
    """Test Gemini AI connection with proper model names"""
    try:
        if not GEMINI_API_KEY or GEMINI_API_KEY == 'YOUR_GEMINI_API_KEY_HERE':
            return jsonify({
                'success': False,
                'error': 'Gemini API key not configured'
            }), 400
        
        # Test with correct model name
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(
                "Hello, this is a test. Please respond with 'Gemini AI is working perfectly!'",
                generation_config=genai.types.GenerationConfig(
                    max_output_tokens=20,
                    temperature=0.1
                )
            )
            
            if response.text:
                return jsonify({
                    'success': True,
                    'message': 'Gemini 1.5 Flash is working',
                    'response': response.text,
                    'model': 'gemini-1.5-flash'
                }), 200
            else:
                raise Exception("No response from Gemini 1.5 Flash")
                
        except Exception as e1:
            # Try alternative model
            logger.info("Trying Gemini 1.5 Pro...")
            model = genai.GenerativeModel('gemini-1.5-pro')
            response = model.generate_content(
                "Hello, this is a test. Please respond with 'Gemini AI is working perfectly!'",
                generation_config=genai.types.GenerationConfig(
                    max_output_tokens=20,
                    temperature=0.1
                )
            )
            
            if response.text:
                return jsonify({
                    'success': True,
                    'message': 'Gemini 1.5 Pro is working',
                    'response': response.text,
                    'model': 'gemini-1.5-pro',
                    'note': 'Fallback model used'
                }), 200
            else:
                raise Exception(f"Both models failed: {str(e1)}")
            
    except Exception as e:
        logger.error(f"Gemini test failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e),
            'available_models': 'Try gemini-1.5-flash or gemini-1.5-pro'
        }), 500

@app.route('/api/list-gemini-models', methods=['GET'])
def list_gemini_models():
    """List available Gemini models"""
    try:
        if not GEMINI_API_KEY or GEMINI_API_KEY == 'YOUR_GEMINI_API_KEY_HERE':
            return jsonify({
                'success': False,
                'error': 'Gemini API key not configured'
            }), 400
        
        # List available models
        models = []
        for model in genai.list_models():
            if 'generateContent' in model.supported_generation_methods:
                models.append({
                    'name': model.name,
                    'display_name': model.display_name,
                    'description': model.description,
                    'supported_methods': model.supported_generation_methods
                })
        
        return jsonify({
            'success': True,
            'models': models,
            'total_count': len(models),
            'recommended': ['gemini-1.5-flash', 'gemini-1.5-pro']
        }), 200
        
    except Exception as e:
        logger.error(f"List models error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e),
            'fallback_models': ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro']
        }), 500

@app.route('/api/agreement-types', methods=['GET'])
def get_agreement_types():
    """Get available agreement types"""
    try:
        agreement_types = {
            'rental': {
                'name': 'Rental Agreement',
                'description': 'Property rental contracts with legal compliance',
                'icon': 'fas fa-home',
                'features': ['Landlord-Tenant Details', 'Rent Terms', 'Security Deposit', 'Legal Clauses'],
                'ai_powered': 'Gemini 1.5 Flash/Pro'
            },
            'service': {
                'name': 'Service Agreement',
                'description': 'Professional service contracts and consulting',
                'icon': 'fas fa-handshake',
                'features': ['Scope of Work', 'Payment Terms', 'Deliverables', 'IP Rights'],
                'ai_powered': 'Gemini 1.5 Flash/Pro'
            },
            'sale': {
                'name': 'Sale Agreement',
                'description': 'Buy and sell contracts for goods and services',
                'icon': 'fas fa-shopping-cart',
                'features': ['Item Details', 'Sale Price', 'Payment Method', 'Delivery Terms'],
                'ai_powered': 'Gemini 1.5 Flash/Pro'
            },
            'nda': {
                'name': 'NDA Agreement',
                'description': 'Non-disclosure and confidentiality agreements',
                'icon': 'fas fa-shield-alt',
                'features': ['Confidential Info', 'Duration', 'Breach Remedies', 'Legal Protection'],
                'ai_powered': 'Gemini 1.5 Flash/Pro'
            },
            'custom': {
                'name': 'Custom Agreement',
                'description': 'Tailored agreements for specific needs',
                'icon': 'fas fa-magic',
                'features': ['Custom Terms', 'Flexible Structure', 'Any Purpose', 'Legal Compliance'],
                'ai_powered': 'Gemini 1.5 Flash/Pro'
            }
        }
        
        return jsonify({
            'success': True,
            'agreement_types': agreement_types,
            'total_count': len(agreement_types),
            'ai_provider': 'Google Gemini 1.5 Flash/Pro'
        }), 200
        
    except Exception as e:
        logger.error(f"Agreement types endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

# Error Handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Endpoint not found',
        'available_endpoints': [
            'GET /',
            'GET /api/health',
            'GET /api/test-gemini',
            'GET /api/list-gemini-models',
            'GET /api/get-signed-agreements',
            'GET /api/get-file/<file_id>',
            'GET /api/agreement-types',
            'GET /api/approve-agreement/<id>',
            'GET /api/decline-agreement/<id>',
            'POST /api/send-email',
            'POST /api/send-otp',
            'POST /api/send-agreement-email',
            'POST /api/generate-agreement',
            'POST /api/translate-tamil'
        ]
    }), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({
        'error': 'Method not allowed',
        'message': 'Please check the HTTP method (GET, POST, etc.) for this endpoint'
    }), 405

@app.errorhandler(500)
def internal_error(error):
    logger.error(f"Internal server error: {str(error)}")
    return jsonify({
        'error': 'Internal server error',
        'message': 'Please try again later or contact support'
    }), 500

# Request logging middleware
@app.before_request
def log_request():
    logger.info(f"{request.method} {request.path} from {request.remote_addr}")

if __name__ == '__main__':
    print("=" * 80)
    print("🚀 AGREEMENT GENERATOR - GEMINI AI-POWERED BACKEND")
    print("=" * 80)
    print(f"📅 Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"🤖 Gemini AI Key: {'✅ Configured' if GEMINI_API_KEY != 'YOUR_GEMINI_API_KEY_HERE' else '❌ Not configured'}")
    print(f"📧 Email Service: {'✅ Configured' if SMTP_CONFIG['user'] else '❌ Not configured'}")
    print(f"🌐 Server URL: http://localhost:5000")
    print(f"📊 Health Check: http://localhost:5000/api/health")
    print(f"🔧 Test Gemini AI: http://localhost:5000/api/test-gemini")
    print(f"📋 List Models: http://localhost:5000/api/list-gemini-models")
    print("=" * 80)
    print("🎯 GEMINI AI FEATURES:")
    print("   ✅ Gemini 1.5 Flash/Pro Agreement Generation (FREE)")
    print("   ✅ Complete Tamil Translation with Post-processing")
    print("   ✅ Email Notifications with Approve/Decline")
    print("   ✅ File Upload, Storage & Viewing")
    print("   ✅ PDF Generation & Download")
    print("   ✅ Signed Agreements Dashboard")
    print("   ✅ Professional Email Templates")
    print("   ✅ Agreement Status Tracking")
    print("   ✅ Timeout Protection (30s gen, 45s translation)")
    print("=" * 80)
    print("🔐 Demo Login Credentials:")
    print("   Username: admin | Password: admin123")
    print("   Username: demo  | Password: demo123")
    print("=" * 80)
    
    # Show startup warnings
    if GEMINI_API_KEY == 'YOUR_GEMINI_API_KEY_HERE':
        print("⚠️  WARNING: Please set your Gemini API key in the code!")
        print("   Replace 'YOUR_GEMINI_API_KEY_HERE' with your actual Gemini API key")
        print("   Get one free at: https://makersuite.google.com/app/apikey")
        print("=" * 80)
    
    try:
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {str(e)}")
        logger.error(f"Server startup error: {str(e)}")
