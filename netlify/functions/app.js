'use strict';

// دالة Netlify: بتلفّ تطبيق Express الموجود في server.js.
// كل المسارات ( / و /login و /admin/... ) بتوصل هنا عن طريق الـ redirect في netlify.toml.
const serverless = require('serverless-http');
const app = require('../../server.js');

// serverless-http بيبعت الـ body كـ Buffer، وده بيخلّي Express يعديه من غير تحليل،
// فتضيع حقول الفورم (ومنها _csrf) وترجع 403. هنا بنحوّله لكائن عادي قبل Express.
function parseBody(req) {
    if (!Buffer.isBuffer(req.body)) return;
    const raw = req.body.toString('utf8');
    const type = String(req.headers['content-type'] || '');

    if (type.indexOf('application/json') === 0) {
        try {
            req.body = raw ? JSON.parse(raw) : {};
        } catch (error) {
            req.body = {};
        }
        return;
    }

    if (type.indexOf('application/x-www-form-urlencoded') === 0) {
        const body = {};
        for (const [key, value] of new URLSearchParams(raw)) {
            if (body[key] === undefined) body[key] = value;
            else if (Array.isArray(body[key])) body[key].push(value);
            else body[key] = [body[key], value];
        }
        req.body = body;
        return;
    }

    req.body = {};
}

exports.handler = serverless(app, {
    request: parseBody,
    binary: false,
});
