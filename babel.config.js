const env = process.env.NODE_ENV
const plugins = []
if (env === 'production') {
    // plugins.push('transform-remove-console')
}
module.exports = {
    presets: ["@vue/cli-plugin-babel/preset"],
    plugins
};