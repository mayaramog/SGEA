import { registerAs } from '@nestjs/config';

export default registerAs('config', () => ({
    port: parseInt(process.env.PORT || '3000', 10),
    nodev: process.env.NODE_ENV,
}))
