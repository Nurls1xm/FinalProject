#!/usr/bin/env node

const https = require('https');

const BOT_TOKEN = '8517664501:AAFen39sIvVy2xPYgEEUPCEkvH1o_Drr7Jg';
const CHAT_ID = '1046597510';
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

// Test 1: Simple text without Markdown
console.log('Test 1: Simple text without Markdown');
const test1 = {
    chat_id: CHAT_ID,
    text: 'Test message 1: Simple text'
};

https.request(`${API_URL}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
}, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => console.log('Test 1 result:', res.statusCode, body));
}).end(JSON.stringify(test1));

// Test 2: Text with newlines, no Markdown
setTimeout(() => {
    console.log('\nTest 2: Text with newlines, no Markdown');
    const test2 = {
        chat_id: CHAT_ID,
        text: 'Test message 2:\nLine 1\nLine 2\nLine 3'
    };
    
    https.request(`${API_URL}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => console.log('Test 2 result:', res.statusCode, body));
    }).end(JSON.stringify(test2));
}, 1000);

// Test 3: Text with Markdown
setTimeout(() => {
    console.log('\nTest 3: Text with Markdown');
    const test3 = {
        chat_id: CHAT_ID,
        text: '*Bold text*\n\nNormal text\n\n`Code`',
        parse_mode: 'Markdown'
    };
    
    https.request(`${API_URL}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => console.log('Test 3 result:', res.statusCode, body));
    }).end(JSON.stringify(test3));
}, 2000);

// Test 4: Exact startup message
setTimeout(() => {
    console.log('\nTest 4: Exact startup message');
    const test4 = {
        chat_id: CHAT_ID,
        text: '🤖 *GoCart Bot запущен!*\n\n✅ Режим: Long Polling\n✅ Кнопки работают\n\nОтправьте /help для списка команд',
        parse_mode: 'Markdown'
    };
    
    const data = JSON.stringify(test4);
    console.log('JSON length:', data.length);
    console.log('JSON:', data);
    
    https.request(`${API_URL}/sendMessage`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    }, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => console.log('Test 4 result:', res.statusCode, body));
    }).end(data);
}, 3000);
