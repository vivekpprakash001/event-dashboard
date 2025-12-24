import React, { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
// import ChatWidget from './ChatWidget'
import styles from './Layout.module.css'

const Layout = ({ children }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen)
    }

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false)
    }

    return (
        <div className={styles.container}>
            <Sidebar 
                isMobileMenuOpen={isMobileMenuOpen}
                onClose={closeMobileMenu}
            />
            {isMobileMenuOpen && (
                <div 
                    className={styles.backdrop}
                    onClick={closeMobileMenu}
                />
            )}
            <main className={styles.main}>
                <Header 
                    onMenuToggle={toggleMobileMenu}
                    isMobileMenuOpen={isMobileMenuOpen}
                />
                {children}
            </main>
            {/* <ChatWidget /> */}
        </div>
    )
}

export default Layout
