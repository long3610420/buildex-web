const path = require('path');
const UglifyJsPlugin = require('uglifyjs-webpack-plugin');
const CompressionWebpackPlugin = require('compression-webpack-plugin');

const NODE_ENV = process.env.NODE_ENV;
const iconVersion = require('crypto').createHash('sha256')
  .update(require('fs').readFileSync(path.join(__dirname, 'public/favicon.ico')))
  .digest('hex').slice(0, 8);

function resolve(dir) {
  return path.join(__dirname, dir);
}

module.exports = {
  transpileDependencies: [/@wagmi/, /@web3modal/, /@walletconnect/],
  lintOnSave: false,
  filenameHashing: true,
  publicPath: '/',
  outputDir: NODE_ENV === 'production' ? 'trade' : 'dist',
  assetsDir: '',
  productionSourceMap: false,
  pwa: {
    name: 'Buildex',
    themeColor: '#7137ff',
    msTileColor: '#f4f2ff',
    assetsVersion: iconVersion,
    manifestOptions: {
      background_color: '#f4f2ff',
      icons: [192, 512].flatMap(size => ['any', 'maskable'].map(purpose => ({
        src: './img/icons/android-chrome-' + (purpose === 'maskable' ? 'maskable-' : '') +
          size + 'x' + size + '.png?v=' + iconVersion,
        sizes: size + 'x' + size,
        type: 'image/png',
        purpose,
      }))),
    },
    iconPaths: {
      // The HTML template links the multi-resolution ICO directly.
      favicon32: null,
      favicon16: null,
      appleTouchIcon: 'img/icons/apple-touch-icon-180x180.png',
      maskIcon: 'img/icons/safari-pinned-tab.svg',
      msTileImage: 'img/icons/msapplication-icon-144x144.png',
    },
    workboxOptions: {
      skipWaiting: true,
      exclude: [
        /\.html$/,
        /\.css$/,
        /\.js$/,
        /\.ts$/,
        /\.ico$/,
        /\.ico1$/,
        /\.(png|jpe?g|gif|svg)(\?.*)?$/,
        /\.(woff|woff2|ttf|eot)$/,
        /\.json$/,
        /\.txt$/,
        /\.cur$/,
      ],
    },
  },
  chainWebpack: (config) => {
    config.plugin('html').tap(args => {
      args[0].iconVersion = iconVersion;
      return args;
    });
    config.module
      .rule('swf')
      .test(/\.swf$/)
      .use('url-loader')
      .loader('url-loader')
      .tap(() => ({
        limit: 10000,
      }));

    if (NODE_ENV === 'production') {
      config.module
        .rule('images')
        .test(/\.(png|jpe?g|gif)(\?.*)?$/)
        .use('image-webpack-loader')
        .loader('image-webpack-loader')
        .options({ bypassOnDebug: true })
        .end();
    }

    config.resolve.alias.set('@', resolve('src'));
    config.plugins.delete('preload-index');
    config.plugins.delete('prefetch');
    config.plugins.delete('fork-ts-checker');
  },
  configureWebpack: (config) => {
    // Webpack 4 hot updates require the build hash in development.
    const jsFilename = NODE_ENV === 'production' ? 'js/[name].[contenthash:8].js' : 'js/[name].[hash:8].js';
    config.output = {
      ...(config.output || {}),
      filename: jsFilename,
      chunkFilename: jsFilename,
    };

    if (NODE_ENV === 'production') {
      const uglifyPlugin = new UglifyJsPlugin({
        uglifyOptions: {
          output: { comments: false },
          compress: {
            drop_debugger: true,
            drop_console: true,
            pure_funcs: ['console.log'],
          },
        },
        sourceMap: false,
        parallel: true,
      });

      if (process.env.BUILD_TARGET !== 'android') {
        const productionGzipExtensions = ['html', 'js', 'css', 'svg'];
        config.plugins.push(
          new CompressionWebpackPlugin({
            algorithm: 'gzip',
            test: new RegExp('\\.(' + productionGzipExtensions.join('|') + ')$'),
            threshold: 10240,
            minRatio: 0.8,
            deleteOriginalAssets: false,
          }),
        );
      }

      config.optimization = {
        ...(config.optimization || {}),
        minimize: true,
        minimizer: [uglifyPlugin],
        moduleIds: 'hashed',
        splitChunks: {
          cacheGroups: {
            framework: {
              name: 'framework',
              test: /[\\/]node_modules[\\/](vue|vue-router|vuex|vue-i18n|element-ui|core-js)[\\/]/,
              chunks: 'initial',
              priority: 10,
              enforce: true,
            },
            // Management charts share a renderer. Keep it out of trading routes.
            echarts: {
              name: 'echarts',
              test: /[\\/]node_modules[\\/](echarts|zrender)[\\/]/,
              chunks: 'async',
              priority: 20,
              enforce: true,
            },
            common: {
              chunks: 'all',
              minSize: 0,
              minChunks: 2,
            },
            vendor: {
              priority: 1,
              test: /node_modules/,
              chunks: 'all',
              minSize: 0,
              minChunks: 2,
            },
            styles: {
              name: 'styles',
              test: /\.(sa|sc|c)ss$/,
              chunks: 'all',
              enforce: true,
            },
          },
        },
        runtimeChunk: { name: 'manifest' },
      };
    }
  },
  css: {
    sourceMap: false,
    loaderOptions: {
      sass: {
        implementation: require('sass'),
      },
      less: {
        modifyVars: {
          'primary-color': '#1890FF',
          'link-color': '#1890FF',
          'border-radius-base': '4px',
        },
        javascriptEnabled: true,
      },
    },
  },
};
