// secretos cualquiera para que jwt firme/verifique en tests
process.env.NODE_ENV = 'test';
process.env.ACCESS_SECRET = 'test_access_secret_que_es_bastante_largo';
process.env.REFRESH_SECRET = 'test_refresh_secret_que_es_bastante_largo';
process.env.ACCESS_TTL = '15m';
process.env.REFRESH_TTL = '7d';
process.env.LOGO_MAX_MB = '2';
