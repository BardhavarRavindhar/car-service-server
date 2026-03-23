const { createLogger, transports, format } = require ('winston');

//const winston=require ('winston');

const logger = createLogger({
    transports: [
        new transports.File({
            filename: 'info.log',
            level: 'info',
            format: format.combine( format.timestamp(),
                                    format.errors({ stack: true }),
                                    format.simple(),
                                    format.printf(info => `${info.level}: ${[info.timestamp]}: ${info.message}`),
                                    )
        })
    ]
});

module.exports = logger;