'use strict';

const MochaSrc = require('mocha')
const Mocha = MochaSrc.Mocha || MochaSrc // Used for compatibility with mocha 12.

const DEFAULT_OPTIONS = {
	reporter: 'spec',
}

module.exports = function(grunt) {
	grunt.registerMultiTask('mocha2025', 'Run node unit tests with Mocha', function() {
		const done = this.async()
		const originalCwd = process.cwd()

		// Backup env to avoid issues if test code modifies it.
		const originalEnv = {
			...process.env
		}

		const options = {
			...DEFAULT_OPTIONS,
			...this.options()
		}

		grunt.log.debug('Using options:',options)

		const mocha = new Mocha(options)

		for (const file of this.filesSrc) {
			grunt.log.debug('Adding file:',file)
			mocha.addFile(file)
		}

		function restore() {
			process.env = originalEnv
			process.chdir(originalCwd) // In case it's been changed during testing.
		}

		mocha.loadFilesAsync().then(()=> {
			mocha.run((failures)=> {
				restore()
				done(!failures)
			})
		}).catch((err)=> {
			restore()
			grunt.log.error(err.stack ?? err)
			done(false)
		})
	})
}
